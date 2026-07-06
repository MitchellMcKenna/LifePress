import { i as e, r as n, n as t } from "./dist-B2FW1Wim.js";
var r;
((e) => {
  (e.Prompt = `PROMPT`), (e.Camera = `CAMERA`), (e.Photos = `PHOTOS`);
})((r ||= {}));
var i;
((e) => {
  (e.Rear = `REAR`), (e.Front = `FRONT`);
})((i ||= {}));
var a;
((e) => {
  (e.Uri = `uri`), (e.Base64 = `base64`), (e.DataUrl = `dataUrl`);
})((a ||= {}));
var o = class extends n {
  async getPhoto(e) {
    return new Promise(async (n, i) => {
      if (e.webUseInput || e.source === r.Photos) this.fileInputExperience(e, n, i);
      else if (e.source === r.Prompt) {
        let r = document.querySelector(`pwa-action-sheet`);
        r || ((r = document.createElement(`pwa-action-sheet`)), document.body.appendChild(r)),
          (r.header = e.promptLabelHeader || `Photo`),
          (r.cancelable = !0),
          (r.options = [
            { title: e.promptLabelPhoto || `From Photos` },
            { title: e.promptLabelPicture || `Take Picture` },
          ]),
          r.addEventListener(`onSelection`, async (t) => {
            t.detail === 0 ? this.fileInputExperience(e, n, i) : this.cameraExperience(e, n, i);
          }),
          r.addEventListener(`onCanceled`, async () => {
            i(new t(`User cancelled photos app`));
          });
      } else this.cameraExperience(e, n, i);
    });
  }
  async pickImages(e) {
    return new Promise(async (e, t) => {
      this.multipleFileInputExperience(e, t);
    });
  }
  async cameraExperience(e, n, r) {
    if (customElements.get(`pwa-camera-modal`)) {
      const a = document.createElement(`pwa-camera-modal`);
      (a.facingMode = e.direction === i.Front ? `user` : `environment`),
        document.body.appendChild(a);
      try {
        await a.componentOnReady(),
          a.addEventListener(`onPhoto`, async (i) => {
            const o = i.detail;
            o === null
              ? r(new t(`User cancelled photos app`))
              : o instanceof Error
                ? r(o)
                : n(await this._getCameraPhoto(o, e)),
              a.dismiss(),
              document.body.removeChild(a);
          }),
          a.present();
      } catch {
        this.fileInputExperience(e, n, r);
      }
    } else
      console.error(
        `Unable to load PWA Element 'pwa-camera-modal'. See the docs: https://capacitorjs.com/docs/web/pwa-elements.`,
      ),
        this.fileInputExperience(e, n, r);
  }
  fileInputExperience(e, n, a) {
    let o = document.querySelector(`#_capacitor-camera-input`),
      s = () => {
        var e;
        (e = o.parentNode) == null || e.removeChild(o);
      };
    o ||
      ((o = document.createElement(`input`)),
      (o.id = `_capacitor-camera-input`),
      (o.type = `file`),
      (o.hidden = !0),
      document.body.appendChild(o),
      o.addEventListener(`change`, (t) => {
        let r = o.files[0],
          i = `jpeg`;
        if (
          (r.type === `image/png` ? (i = `png`) : r.type === `image/gif` && (i = `gif`),
          e.resultType === `dataUrl` || e.resultType === `base64`)
        ) {
          const t = new FileReader();
          t.addEventListener(`load`, () => {
            if (e.resultType === `dataUrl`) n({ dataUrl: t.result, format: i });
            else if (e.resultType === `base64`) {
              const e = t.result.split(`,`)[1];
              n({ base64String: e, format: i });
            }
            s();
          }),
            t.readAsDataURL(r);
        } else n({ webPath: URL.createObjectURL(r), format: i }), s();
      }),
      o.addEventListener(`cancel`, (e) => {
        a(new t(`User cancelled photos app`)), s();
      })),
      (o.accept = `image/*`),
      (o.capture = !0),
      e.source === r.Photos || e.source === r.Prompt
        ? o.removeAttribute(`capture`)
        : e.direction === i.Front
          ? (o.capture = `user`)
          : e.direction === i.Rear && (o.capture = `environment`),
      o.click();
  }
  multipleFileInputExperience(e, n) {
    let r = document.querySelector(`#_capacitor-camera-input-multiple`),
      i = () => {
        var e;
        (e = r.parentNode) == null || e.removeChild(r);
      };
    r ||
      ((r = document.createElement(`input`)),
      (r.id = `_capacitor-camera-input-multiple`),
      (r.type = `file`),
      (r.hidden = !0),
      (r.multiple = !0),
      document.body.appendChild(r),
      r.addEventListener(`change`, (t) => {
        const n = [];
        for (let e = 0; e < r.files.length; e++) {
          let t = r.files[e],
            i = `jpeg`;
          t.type === `image/png` ? (i = `png`) : t.type === `image/gif` && (i = `gif`),
            n.push({ webPath: URL.createObjectURL(t), format: i });
        }
        e({ photos: n }), i();
      }),
      r.addEventListener(`cancel`, (e) => {
        n(new t(`User cancelled photos app`)), i();
      })),
      (r.accept = `image/*`),
      r.click();
  }
  _getCameraPhoto(e, t) {
    return new Promise((n, r) => {
      const i = new FileReader(),
        a = e.type.split(`/`)[1];
      t.resultType === `uri`
        ? n({ webPath: URL.createObjectURL(e), format: a, saved: !1 })
        : (i.readAsDataURL(e),
          (i.onloadend = () => {
            const e = i.result;
            t.resultType === `dataUrl`
              ? n({ dataUrl: e, format: a, saved: !1 })
              : n({ base64String: e.split(`,`)[1], format: a, saved: !1 });
          }),
          (i.onerror = (e) => {
            r(e);
          }));
    });
  }
  async checkPermissions() {
    if (typeof navigator > `u` || !navigator.permissions)
      throw this.unavailable(`Permissions API not available in this browser`);
    try {
      return {
        camera: (await window.navigator.permissions.query({ name: `camera` })).state,
        photos: `granted`,
      };
    } catch {
      throw this.unavailable(`Camera permissions are not available in this browser`);
    }
  }
  async requestPermissions() {
    throw this.unimplemented(`Not implemented on web.`);
  }
  async pickLimitedLibraryPhotos() {
    throw this.unavailable(`Not implemented on web.`);
  }
  async getLimitedLibraryPhotos() {
    throw this.unavailable(`Not implemented on web.`);
  }
};
new o();
var s = e(`Camera`, { web: () => new o() });
export { a as CameraResultType, r as CameraSource, s as Camera };
