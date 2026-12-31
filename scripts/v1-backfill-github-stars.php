#!/usr/bin/env php
<?php
// One-off for the v1 (PHP) lifestream on mitchmckenna.com.
//
// Its cron got a 301 from 2026-07-04 to 2026-12-30 and imported nothing. The
// GitHub atom feed only reaches back about 30 days, so the stars in between
// never came in. The stars API keeps starred_at forever: read it and insert
// rows shaped like the ones the feed importer writes.
//
//   php v1-backfill-github-stars.php            # dry run
//   php v1-backfill-github-stars.php --apply    # insert
//
// Safe to re-run: a repo already imported since SINCE is skipped.

const APP = '/var/www/mitchmckenna.com';
const USER = 'MitchellMcKenna';
const AVATAR = 'https://avatars.githubusercontent.com/u/50337?s=64&amp;v=4';
const SINCE = '2026-07-03T19:13:00Z'; // the minute after the last star imported before the outage

// Same result as CI's url_title($title, '-', true).
function slug(string $title): string
{
    return trim(preg_replace(['/[^a-z0-9 _-]/', '/\s+/', '/-+/'], ['', '-', '-'], strtolower($title)), '-');
}

// 471 -> "471", 5321 -> "5.3k", 105400 -> "105k", as GitHub prints star counts.
function kfmt(int $n): string
{
    if ($n < 1000) {
        return (string) $n;
    }
    return ($n < 100000 ? rtrim(rtrim(number_format($n / 1000, 1), '0'), '.') : (string) round($n / 1000)) . 'k';
}

slug('MitchellMcKenna starred immich-app/immich') === 'mitchellmckenna-starred-immich-appimmich' or exit("slug self-check failed\n");
[kfmt(471), kfmt(5321), kfmt(5000), kfmt(105400)] === ['471', '5.3k', '5k', '105k'] or exit("kfmt self-check failed\n");

// The feed's "watch" card, minus the "Updated <date>" line (it would show today's date, not the star's).
function card(array $star): string
{
    $e = fn($v) => htmlspecialchars((string) $v, ENT_QUOTES);
    $repo = $star['repo'];
    $url = $e($repo['html_url']);
    $name = $e($repo['full_name']);
    $me = 'https://github.com/' . USER;
    // The feed prints the time in Pacific.
    $when = (new DateTime($star['starred_at']))->setTimezone(new DateTimeZone('America/Los_Angeles'));
    $desc = $repo['description'] ? "<div>\n      <p>{$e($repo['description'])}</p>\n    </div>" : '';
    $lang = $repo['language'] ? "<span><span itemprop=\"programmingLanguage\">{$e($repo['language'])}</span></span>" : '';
    $count = kfmt($repo['stargazers_count']);
    $user = USER;
    $avatar = AVATAR;

    return <<<HTML
<div><div>
<!-- watch -->
<div>
  <div>
    <span><a href="$me" rel="noreferrer"><img src="$avatar" width="32" height="32" alt="@$user" /></a></span>
    <a href="$me" rel="noreferrer">$user</a>
    starred
    <a href="$url" rel="noreferrer">$name</a>
    <span>
      · <relative-time tense="past" datetime="{$when->format('c')}" data-view-component="true">{$when->format('F j, Y H:i')}</relative-time>
    </span>
  </div>
  <div>
    <div>
      <a href="$url" rel="noreferrer">$name</a>
    </div>
    $desc
    <p>
      $lang
      <span><a href="$url/stargazers" rel="noreferrer">$count</a></span>
    </p>
  </div>
</div>
</div></div>
HTML;
}

// Newest first, one page of 100 at a time.
function stars(): Generator
{
    $ctx = stream_context_create(['http' => [
        'header' => "Accept: application/vnd.github.star+json\r\nUser-Agent: lifepress-backfill\r\n",
        'timeout' => 30,
    ]]);
    for ($page = 1; ; $page++) {
        $json = file_get_contents('https://api.github.com/users/' . USER . "/starred?per_page=100&page=$page", false, $ctx);
        $json !== false or exit("GitHub API request failed (rate limit is 60/hour unauthenticated)\n");
        $rows = json_decode($json, true, flags: JSON_THROW_ON_ERROR);
        if (!$rows) {
            return;
        }
        foreach ($rows as $row) {
            yield $row;
        }
    }
}

$apply = in_array('--apply', $argv, true);

define('BASEPATH', 'x');
define('ENVIRONMENT', 'production');
require APP . '/application/config/database.php';
$c = $db['default'];
$m = new mysqli($c['hostname'], $c['username'], $c['password'], $c['database']); // throws on error (PHP 8.1+)
$m->set_charset('utf8mb4');

$feed = $m->execute_query('SELECT feed_id FROM feeds WHERE feed_url = ?', ['https://github.com/' . USER . '.atom'])->fetch_column();
$feed or exit("GitHub feed not found in feeds table\n");

$since = strtotime(SINCE);
$ids = [];
$new = 0;
foreach (stars() as $star) {
    $ts = strtotime($star['starred_at']);
    if ($ts < $since) {
        break;
    }
    $repo = $star['repo'];
    $title = USER . ' starred ' . $repo['full_name'];
    $when = gmdate('Y-m-d H:i', $ts);

    $have = $m->execute_query(
        'SELECT 1 FROM items WHERE item_feed_id = ? AND item_permalink = ? AND item_date >= ? LIMIT 1',
        [$feed, $repo['html_url'], $since]
    )->fetch_column();
    if ($have) {
        echo "$when  have    {$repo['full_name']}\n";
        continue;
    }

    $new++;
    echo "$when  " . ($apply ? 'insert' : 'would ') . "  {$repo['full_name']}\n";
    if (!$apply) {
        continue;
    }

    $content = card($star);
    // Same keys the importer stores (lifepress.php add_new_items).
    $data = [
        'title' => $title,
        'permalink' => $repo['html_url'],
        'content' => $content,
        'enclosures' => [],
        'categories' => null,
        'tags' => '',
        'image' => AVATAR,
        'geo' => false,
    ];
    $m->execute_query(
        "INSERT INTO items (item_date, item_content, item_title, item_permalink, item_status, item_name, item_parent, item_data, item_feed_id)
         VALUES (?, ?, ?, ?, 'publish', ?, 0, ?, ?)",
        // The importer's dates land on the minute; match it.
        [intdiv($ts, 60) * 60, $content, $title, $repo['html_url'], slug($title), serialize($data), $feed]
    );
    $ids[] = $m->insert_id;
}

echo $apply
    ? "inserted $new" . ($ids ? ' (items.ID ' . min($ids) . '..' . max($ids) . ')' : '') . "\n"
    : "$new to insert. Dry run: pass --apply to write.\n";
