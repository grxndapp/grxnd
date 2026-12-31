"use server"
import { render } from "@react-email/components";
import { ReactNode } from "react";
import nodemailer from "nodemailer";
import { formatDay } from "@/lib/proOffer";
import { trackServerError } from "@/lib/tracking";
import CancelledSubscriptionEmail from "@/emails/CancelledSubscriptionEmail";
import WelcomeToGrxndEmail from "@/emails/WelcomeEmail";

export default async function sendMail (to: string, subject: string, content: ReactNode) {
   try {
      const emailBody = await render(content);
      const transporter = nodemailer.createTransport({
         service: "gmail",
         secure: true,
         host: "smtp.gmail.com",
         port: 465,
         auth: {
            user: 'grxndapp@gmail.com',
            pass: process.env.GOOGLE_APP_PASSWORD!
         },
      });
   
      await transporter.sendMail({
         from: `"Grxnd Team" <grxndapp@gmail.com>`,
         to, subject, html: emailBody
      });
      return true;
   } catch (e) {
      // Without the address, so nothing personal is saved. Gmail also has a daily sending limit, which shows up here.
      await trackServerError(e, `Email: ${subject}`);
      return false;
   }
}

export async function sendSubscriptionCancellationEmail (user: Partial<User>, proEnds?: Date) {
   try {
      await sendMail(
         user.email!, `Your Grxnd Subscription Has Been Cancelled`,
         CancelledSubscriptionEmail({ username: user.name!, proEnds: proEnds && formatDay(proEnds) })
      );
   } catch (err) {
      console.error(err);
   }
}

export async function sendSubscriptionSuccessEmail (user: Partial<User>) {
   try {
      await sendMail(
         user.email!, `Your Grxnd Subscription Is Active`,
         WelcomeToGrxndEmail({ username: user.name! })
      );
   } catch (err) {
      console.error(err);
   }
}