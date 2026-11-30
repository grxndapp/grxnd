import { dalRequireAuthRedirect } from '@/dal/helpers'
import GrxndTutorPage from './GrxndTutorPage';

export default async function page() {
   await dalRequireAuthRedirect();
   return <GrxndTutorPage />
}
