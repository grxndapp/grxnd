import { dalRequireSubscriber } from '@/dal/helpers'
import HoldToUnlockPage from './HoldToUnlockPage';

export default async function page() {
   await dalRequireSubscriber();
   return <HoldToUnlockPage />
}