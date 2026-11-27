/* Tiny renderer for the Raeve ERP screen mockups.
   Supports {{path}}, <sc-for list="{{x}}" as="y">, <sc-if value="{{x}}"> and onClick="{{fn}}". */
class DCLogic {
  constructor() { this.props = {}; this.state = {}; }
  setState(p) { this.state = Object.assign({}, this.state, p); if (this.__r) this.__r(); }
  forceUpdate() { if (this.__r) this.__r(); }
}
function dcGet(scope, path) {
  path = path.trim();
  if (path === 'true') return true;
  if (path === 'false') return false;
  if (/^-?\d+(\.\d+)?$/.test(path)) return +path;
  return path.split('.').reduce((o, k) => (o == null ? undefined : o[k]), scope);
}
function dcEsc(s) {
  return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
function dcRender(t, scope, H) {
  t = t.replace(/<sc-for\s+list="\{\{([^}]+)\}\}"\s+as="(\w+)"[^>]*>([\s\S]*?)<\/sc-for>/g, (m, l, as, inner) =>
    (dcGet(scope, l) || []).map((it, i) => dcRender(inner, Object.assign({}, scope, { [as]: it, $index: i }), H)).join(''));
  t = t.replace(/<sc-if\s+value="\{\{([^}]+)\}\}"[^>]*>([\s\S]*?)<\/sc-if>/g, (m, v, inner) =>
    dcGet(scope, v) ? dcRender(inner, scope, H) : '');
  t = t.replace(/\son([A-Z]\w*)="\{\{([^}]+)\}\}"/g, (m, ev, p) => {
    const f = dcGet(scope, p);
    if (typeof f !== 'function') return '';
    H.push([ev.toLowerCase(), f]);
    return ' data-h="' + (H.length - 1) + '"';
  });
  return t.replace(/\{\{([^}]+)\}\}/g, (m, p) => dcEsc(dcGet(scope, p)));
}
function dcMount(C, T) {
  const c = new C();
  const root = document.getElementById('app');
  c.__r = () => {
    const H = [];
    root.innerHTML = dcRender(T, c.renderVals(), H);
    root.querySelectorAll('[data-h]').forEach((el) => {
      const h = H[+el.getAttribute('data-h')];
      el.addEventListener(h[0], h[1]);
    });
  };
  c.__r();
}
