import { PostEditor } from '../post-editor';
import { isAdminAuthorized } from '@/lib/admin-auth';
import { AdminGate } from '../../admin-gate';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Admin · Articol nou' };

export default async function NewPostPage(
  props: {
    searchParams: Promise<{ key?: string }>;
  }
) {
  const searchParams = await props.searchParams;
  const provided = searchParams.key;
  if (!(await isAdminAuthorized(provided))) {
    return <AdminGate />;
  }

  return (
    <div className="container py-10 max-w-3xl">
      <h1 className="font-display text-3xl text-burgundy mb-6">Articol nou</h1>
      <PostEditor adminKey={provided ?? ''} />
    </div>
  );
}
