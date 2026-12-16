import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { db } from './db';

async function main() {
  const wastePrices = [
    { wasteType: 'organik', label: 'Sampah Organik', pricePerKg: 1500 },
    { wasteType: 'non_organik', label: 'Sampah Non Organik', pricePerKg: 3000 },
    { wasteType: 'lainnya', label: 'Sampah Lainnya', pricePerKg: 1000 },
  ];

  for (const item of wastePrices) {
    await db.orm.public.WastePrice.upsert({
      create: item,
      update: { label: item.label, pricePerKg: item.pricePerKg },
    });
  }

  const rewards = [
    {
      title: 'Tarik Saldo E-Wallet (DANA / GoPay / OVO)',
      description: 'Pencairan saldo digital ke dompet elektronik pilihan Anda.',
      category: 'cashout',
      costAmount: 10000,
      isActive: true,
    },
    {
      title: 'Voucher Pulsa / Token Listrik Rp20.000',
      description: 'Kode voucher pulsa atau token listrik PLN prabayar senilai Rp20.000.',
      category: 'layanan',
      costAmount: 20000,
      isActive: true,
    },
    {
      title: 'Paket Sembako Eco-Pack',
      description: 'Paket beras 2 kg, minyak goreng 1 liter, dan gula pasir 1 kg.',
      category: 'hadiah',
      costAmount: 25000,
      isActive: true,
    },
  ];

  for (const reward of rewards) {
    await db.orm.public.Reward.upsert({
      create: reward,
      update: {
        description: reward.description,
        category: reward.category,
        costAmount: reward.costAmount,
        isActive: reward.isActive,
      },
    });
  }

  const petugasHash = await bcrypt.hash('petugas123', 10);
  const wargaHash = await bcrypt.hash('warga123', 10);

  await db.orm.public.User.upsert({
    create: {
      name: 'Budi Santoso (Petugas)',
      email: 'petugas@ficyma.id',
      phone: '081200000001',
      passwordHash: petugasHash,
      role: 'petugas',
      accountStatus: 'aktif',
      walletBalance: 0,
    },
    update: {
      name: 'Budi Santoso (Petugas)',
      role: 'petugas',
      accountStatus: 'aktif',
    },
  });

  const warga = await db.orm.public.User.upsert({
    create: {
      name: 'Siti Aminah',
      email: 'warga@ficyma.id',
      phone: '081200000002',
      passwordHash: wargaHash,
      role: 'warga',
      accountStatus: 'aktif',
      walletBalance: 15000,
    },
    update: {
      name: 'Siti Aminah',
      role: 'warga',
      accountStatus: 'aktif',
    },
  });

  const existingAddress = await db.orm.public.UserAddress
    .where({ userId: warga.id })
    .first();

  if (!existingAddress) {
    await db.orm.public.UserAddress.create({
      userId: warga.id,
      label: 'Rumah',
      fullAddress: 'Jl. Melati Indah No. 14, RT 03/RW 05, Kelurahan Sukamaju',
      notes: 'Pagar cat hijau di sebelah warung',
      isDefault: true,
    });
  }

  console.log('Seed FICYMA selesai.');
}

main()
  .catch((error) => {
    console.error('Seed gagal:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await db.close();
  });
