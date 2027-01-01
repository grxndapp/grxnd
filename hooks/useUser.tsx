'use client'
import { getUserClient } from "@/app/actions/user";
import {
   createContext,
   useCallback,
   useContext,
   useEffect,
   useRef,
   useState
} from "react";

type UserContextType = {
   user: ClientUser | null;
   userScore: number;
   userPersonality: UserPersonality | null;
   authentication: "unloaded" | "loading" | "authenticated" | "no-user" | "error";
   refreshUser: () => Promise<boolean>;
   /** Shows a change that's already saved, without loading the account again. */
   updateUser: (changes: Partial<ClientUser>) => void;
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
   const [authentication, setAuthentication] = useState<UserContextType["authentication"]>("unloaded");

   const requestId = useRef(0);

   const refreshUser = useCallback(async (): Promise<boolean> => {
      const currentRequest = ++requestId.current;

      setAuthentication("loading");

      try {
         const result = await getUserClient();

         if (currentRequest !== requestId.current) return false;

         if (!result?.user) {
            setUser(null);
            setUserScore(0);
            setUserPersonality(null);
            setAuthentication("no-user");

            return false;
         }

         setUser(result.user);
         setUserScore(result.userScore ?? 0);
         setUserPersonality(result.userPersona ?? null);
         setAuthentication("authenticated");

         return true;
      } catch (error) {
         if (currentRequest !== requestId.current) return false;

         console.error("Failed to fetch user:", error);

         setUser(null);
         setUserScore(0);
         setUserPersonality(null);
         setAuthentication("error");

         return false;
      }
   }, []);

   const updateUser = useCallback((changes: Partial<ClientUser>) => {
      setUser(current => current && { ...current, ...changes });
   }, []);

   useEffect(() => {
      void refreshUser();

      return () => {
         requestId.current++;
      };
   }, [refreshUser]);

   return (
      <UserContext.Provider value={{
         user,
         userScore,
         userPersonality,
         authentication,
         refreshUser,
         updateUser
      }}>
         {children}
      </UserContext.Provider>
   );
};