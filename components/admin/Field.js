import { Children, cloneElement, isValidElement, useId } from 'react';

// The admin's labelled field wrapper, shared by app/admin/page.js and the
// Reports components. Module-level so inputs never lose focus on re-render.
//
// The label is tied to the field's first native input/select/textarea (its
// own id, or one made here), so screen readers announce what each field is
// and clicking the label focuses it. Fields whose control is a custom
// component (an uploader, the client picker) keep a plain label.
const NATIVE = new Set(['input', 'select', 'textarea']);

export default function Field({ label, hint, children }) {
  const autoId = useId();
  const list = Children.toArray(children);
  const at = list.findIndex((child) => isValidElement(child) && NATIVE.has(child.type));
  const target = at === -1 ? null : list[at].props.id || autoId;
  const kids = at === -1 || list[at].props.id ? list : list.map((child, i) => (i === at ? cloneElement(child, { id: autoId }) : child));
  return (
    <div className="field">
      <label htmlFor={target || undefined}>{label}{hint ? <span className="field-hint-inline">{hint}</span> : null}</label>
      {kids}
    </div>
  );
}
