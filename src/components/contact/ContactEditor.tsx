import { Input } from "../ui/Input";
import { Textarea } from "../ui/Textarea";
import type { Contact, ContactValue } from "../../types/contact";

const fields = [
  ["firstName", "First name"], ["middleName", "Middle name"], ["lastName", "Last name"],
  ["displayName", "Display name"], ["organization", "Organization"], ["jobTitle", "Job title"],
  ["address", "Address"], ["website", "Website"],
] as const;

export function ContactEditor({ contact, onChange, prefix = "contact" }: { contact: Contact; onChange: (contact: Contact) => void; prefix?: string }) {
  const setField = (key: keyof Contact, original: string) => onChange({ ...contact, [key]: original ? { ...(contact[key] as ContactValue | undefined), original } : undefined });
  const setItem = (key: "emails" | "phones", index: number, property: "original" | "label", value: string) => {
    const source = contact[key].length ? contact[key] : [{ original: "" }];
    const list = source.map((item, i) => i === index ? { ...item, [property]: value } : item);
    onChange({ ...contact, [key]: list });
  };
  const updateList = (key: "emails" | "phones", list: ContactValue[]) => onChange({ ...contact, [key]: list });
  return <div className="grid w-full min-w-0 max-w-full gap-4 sm:grid-cols-2">
    {fields.map(([key, label]) => <Input key={key} id={`${prefix}-${key}`} label={label} value={contact[key]?.original ?? ""} onChange={(event) => setField(key, event.target.value)} />)}
    <Textarea id={`${prefix}-notes`} label="Notes" value={contact.notes?.original ?? ""} onChange={(event) => setField("notes", event.target.value)} />
    {(["emails", "phones"] as const).map((key) => {
      const title = key === "emails" ? "Email addresses" : "Phone numbers";
      const list = contact[key].length ? contact[key] : [{ original: "" }];
      return <fieldset key={key} className="grid min-w-0 gap-3 sm:col-span-2"><legend className="text-sm font-semibold text-primary">{title}</legend>
        {list.map((entry, index) => <div key={index} className="grid min-w-0 gap-2 sm:grid-cols-[minmax(0,1fr)_minmax(0,12rem)_auto]">
          <Input id={`${prefix}-${key}-${index}`} label={`${key === "emails" ? "Email address" : "Phone number"} ${index + 1}`} value={entry.original} onChange={(event) => setItem(key, index, "original", event.target.value)} />
          <Input id={`${prefix}-${key}-label-${index}`} label="Label (optional)" value={entry.label ?? ""} onChange={(event) => setItem(key, index, "label", event.target.value)} />
          {list.length > 1 && <button type="button" className="min-h-10 w-full rounded-lg border border-border px-3 text-sm focus-visible:outline-2 focus-visible:outline-focus sm:w-auto" onClick={() => updateList(key, list.filter((_, i) => i !== index))}>Remove {key === "emails" ? "email" : "phone"} {index + 1}</button>}
        </div>)}
        <button type="button" className="min-h-10 w-full rounded-lg border border-border px-3 text-sm focus-visible:outline-2 focus-visible:outline-focus sm:w-auto sm:justify-self-start" onClick={() => updateList(key, [...list, { original: "" }])}>Add {key === "emails" ? "email address" : "phone number"}</button>
      </fieldset>;
    })}
  </div>;
}
