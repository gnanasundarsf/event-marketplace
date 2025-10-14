import { redirect } from 'next/navigation';

export default function ServicesIndexPage() {
  // Redirect to the home services listing. Keeping a single source of truth at `/`.
  redirect('/');
}
