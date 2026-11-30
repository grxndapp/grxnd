import { dalRequireAuthRedirect } from '@/dal/helpers'
import { Metadata } from 'next';
import GrxndTutorPage from './GrxndTutorPage';

export async function generateMetadata (): Promise<Metadata> {
   return { title: "Grxnd Tutor" }
}

export default async function page() {
   await dalRequireAuthRedirect();
   return <GrxndTutorPage />
}
