import { useEffect, useRef } from "react";
import "./StaffPunchDialog.css";

export type StaffPunch = { id:string; name:string; label?:string; direction:"ENTRY"|"EXIT"; factor?:boolean };

export default function StaffPunchDialog({person,language,busy,cancel,confirm}:{
  person:StaffPunch;language:string;busy:boolean;cancel:()=>void;confirm:(password:string,code?:string)=>void;
}) {
  const dialog=useRef<HTMLDialogElement>(null);
  const fr=language==="fr";
  const text=(a:string,b:string)=>fr?a:b;
  const entry=person.direction==="ENTRY";
  useEffect(()=>{
    const node=dialog.current!;
    node.showModal();
    node.querySelector("input")?.focus();
    return ()=>node.close();
  },[person.factor]);
  return <dialog className="kcs-staff-proof" ref={dialog} aria-labelledby="proof-title" onCancel={e=>{e.preventDefault();if(!busy) cancel();}}>
    <form autoComplete="off" onSubmit={event=>{
      event.preventDefault();
      if (busy) return;
      const form=event.currentTarget;
      const fields=new FormData(form);
      form.reset();
      confirm(String(fields.get("proof")??""),String(fields.get("factor")??""));
    }}>
      <small>KCS SENTINEL · {text("PERSONNEL","STAFF")}</small>
      <h2 id="proof-title">{entry?text("Confirmer mon entrée","Confirm my arrival"):text("Confirmer ma sortie","Confirm my departure")}</h2>
      <div className="kcs-staff-identity"><strong>{person.name}</strong>{person.label&&<span>{person.label}</span>}</div>
      <p>{text("Vérifiez votre nom. Saisissez vous-même votre mot de passe Nexus. Vous restez sur le poste de pointage.","Check your name. Enter your own Nexus password. This does not sign you into the kiosk.")}</p>
      <label>{text("Mot de passe de l’écosystème","Ecosystem password")}
        <input name="proof" type="password" autoComplete="new-password" spellCheck={false} maxLength={512} required disabled={busy}/>
      </label>
      {person.factor&&<label>{text("Saisissez à nouveau le mot de passe et le code à six chiffres","Re-enter your password and six-digit verification code")}
        <input name="factor" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} autoComplete="one-time-code" required disabled={busy}/>
      </label>}
      <footer>
        <button type="button" disabled={busy} onClick={cancel}>{text("Annuler","Cancel")}</button>
        <button type="submit" disabled={busy}>{busy?text("Vérification…","Checking…"):text("Confirmer","Confirm")}</button>
      </footer>
    </form>
  </dialog>;
}
