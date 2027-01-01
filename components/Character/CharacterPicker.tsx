"use client"
import { useState } from "react"
import { Check } from "lucide-react"
import { changeCharacterColour } from "@/app/actions/character"
import { characterColour, characterColours, type CharacterColourId } from "@/lib/character"
import { useUser } from "@/hooks/useUser"
import { useModal } from "../Modal/ModalContext"
import { CustomSpinner } from "../Spinner/Spinner"
import { Character } from "./Character"

/** Gives a function that opens the colour picker. The colour is saved to the account, so the app shows it too. */
export function useCharacterPicker () {
   const { user, updateUser } = useUser();
   const { showModal, close } = useModal();

   return () => showModal({
      content: (
         <CharacterPicker
            current={characterColour(user?.characterColour).id}
            onSaved={colour => updateUser({ characterColour: colour })}
            onClose={close}
         />
      )
   });
}

type CharacterPickerProps = {
   current: CharacterColourId;
   onSaved: (colour: CharacterColourId) => void;
   onClose: () => void;
}

function CharacterPicker ({ current, onSaved, onClose }: CharacterPickerProps) {
   const [picked, setPicked] = useState(characterColour(current));
   const [hello, setHello] = useState(0);
   const [saving, setSaving] = useState(false);
   const [failed, setFailed] = useState(false);

   async function save () {
      if (picked.id !== current) {
         setSaving(true);
         setFailed(false);
         const saved = await changeCharacterColour(picked.id).catch(() => false);
         setSaving(false);
         if (!saved) return setFailed(true);
         onSaved(picked.id);
      }
      onClose();
   }

   return (
      <div className="character-picker">
         <Character colour={picked.id} size={140} hello={hello} />
         <div className="text-l bold-700 accent-color-gradient-dark-text text-center">Pick your colour</div>
         <div className="text-xxs bold-600 text-center" style={{ color: picked.deep }}>{picked.name}</div>

         <div className="character-swatches" role="radiogroup" aria-label="Colour">
            {characterColours.map(colour => (
               <button
                  key={colour.id} type="button" role="radio" aria-checked={colour.id === picked.id} aria-label={colour.name}
                  className="character-swatch" style={{ background: colour.deep }}
                  onClick={() => { setPicked(colour); setHello(n => n + 1); setFailed(false); }}
               >
                  <span style={{ background: colour.mid }}>{colour.id === picked.id && <Check size={26} strokeWidth={3.6} />}</span>
               </button>
            ))}
         </div>

         {failed && <div className="text-xxxs bold-600 error text-center full pd-05 mb-1">Couldn't save your colour. Please try again.</div>}
         <button className="xxs full pd-15 radius-20" disabled={saving} onClick={save}>
            {saving && <CustomSpinner color="#fff" size={17} />} Save
         </button>
      </div>
   );
}
