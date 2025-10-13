import { redirect } from 'next/navigation';

export default function AddServicePage() {
  // Redirect to the My Services create form (keeps logic in one place)
  redirect('/services/my?create=1');
}