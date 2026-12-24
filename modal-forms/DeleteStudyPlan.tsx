'use client'
import { useModal } from "@/components/Modal/ModalContext";
import { CircleX, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { deleteStudyPlan } from "@/app/actions/study-plan";
import AwaitButton from "@/components/AwaitButton/AwaitButton";

type DeleteStudyPlanProps = {
   planId: string;
   subjectName: string;
   onDeleted?: () => void;
}

export default function DeleteStudyPlan ({ planId, subjectName, onDeleted }: DeleteStudyPlanProps) {
   const { close } = useModal();

   async function handleDeleteStudyPlan (callback: Function) {
      const deleted = await deleteStudyPlan(planId);
      if (deleted) {
         toast.success("Deleted Study Plan");
         if (onDeleted) onDeleted();
         close();
      } else {
         toast.error("Failed to delete study plan");
      }
      callback();
   }

   return (
      <div className="box full pd-2 pdx-2">
         <div className="text-xl bold-600 full accent-color">Delete Study Plan</div>
         <div className="text-xs pd-1 full">
            Are you sure you want to delete your <b>{subjectName}</b> study plan? This can't be undone.
            Your notes, quizzes and points will stay.
         </div>
         <div className="box full dfb wrap gap-10 pd-1">
            <AwaitButton className="xxs pd-12 pdx-2 delete" onClick={handleDeleteStudyPlan}>
               <Trash2 size={17} /> Delete
            </AwaitButton>
            <button className="xxs pd-12 pdx-2 outline-black" onClick={close}>
               <CircleX size={17} /> Cancel
            </button>
         </div>
      </div>
   )
}
