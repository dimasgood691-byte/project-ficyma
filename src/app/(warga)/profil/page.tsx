import { redirect } from 'next/navigation';
import { db } from '@/prisma/db';
import { getCurrentUser } from '@/lib/session';
import { ProfileManager } from '@/components/warga/ProfileManager';

export default async function ProfilPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect('/login');
  }
  if (user.role === 'petugas') {
    redirect('/petugas');
  }

  const rawAddresses = await db.orm.public.UserAddress.where((a) => a.userId.eq(user.id))
    .orderBy((a) => a.createdAt.asc())
    .select('id', 'label', 'fullAddress', 'notes', 'isDefault')
    .all();

  const addresses = [...rawAddresses].sort((a, b) => Number(b.isDefault) - Number(a.isDefault));

  return (
    <div className="mx-auto max-w-2xl">
      <ProfileManager
        user={{
          name: user.name,
          email: user.email,
          phone: user.phone,
          accountStatus: user.accountStatus,
        }}
        addresses={addresses}
      />
    </div>
  );
}
