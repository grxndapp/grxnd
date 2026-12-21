import { dalRequireSubscriber } from "@/dal/helpers";
import { getUserGrxndHuntStatus } from "../actions/grxndHuntGiveaway";
import { redirect } from "next/navigation";
import GiveawayPage from "./GiveawayPage";

export default async function page() {
   await dalRequireSubscriber();
   const userGrxndHuntStatus = await getUserGrxndHuntStatus();
   if (userGrxndHuntStatus == null) redirect("/home");
   return <GiveawayPage userGiveawayStatus={{ 
      triesLeft: userGrxndHuntStatus.triesLeft,
      answers: userGrxndHuntStatus.answers
   }} />
}
