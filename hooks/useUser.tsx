'use client'
import { getUserClient } from "@/app/actions/user";
import { createContext, useCallback, useContext, useEffect, useState } from "react";

type UserContextType = {
   user: ClientUser | null;
   userScore: number;
   userPersonality: UserPersonality | null;
   authentication: "unloaded" | "loading" | "authenticated" | "no-user";
};

const UserContext = createContext<UserContextType | null>(null);

export const useUser = () => {
   const ctx = useContext(UserContext);
   if (!ctx) throw new Error("UserProvider is missing");
   return ctx;
};

export const UserProvider = ({ children }: { children: React.ReactNode }) => {
   const [user, setUser] = useState<ClientUser | null>(null);
   const [userScore, setUserScore] = useState<number>(0);
   const [userPersonality, setUserPersonality] = useState<UserPersonality | null>(null);
   const [authentication, setAuthentication] = useState<UserContextType['authentication']>("unloaded");

   const onLoad =  useCallback(async () => {
      setAuthentication("loading");
      const { user, userPersona, userScore } = await getUserClient();
      setUser(user);
      setUserScore(userScore ?? 0);
      setUserPersonality(userPersona);
      setAuthentication( user ? "authenticated" : "no-user" );
   }, []);

   useEffect(() => { onLoad() }, [])

   return (
      <UserContext.Provider value={{ user, userScore, userPersonality, authentication }}>
         {children}
      </UserContext.Provider>
   );
};
