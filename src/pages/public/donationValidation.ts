import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

export const donationSchema = z.object({
  name: z.string().trim().max(120, 'El nombre es demasiado largo').optional(),
  email: z.string().trim().email('Ingresa un correo electrónico válido').max(180),
  amount: z.string().min(1, 'Ingresa un monto').refine((value) => {
    const amount = Number(value);
    return Number.isFinite(amount) && amount >= 1 && amount <= 100000;
  }, 'El monto debe estar entre $1 y $100.000'),
  categoryId: z.string().uuid('Selecciona un destino válido'),
  isAnonymous: z.boolean(),
  privacyAccepted: z.boolean().refine((accepted) => accepted, 'Debes aceptar el tratamiento de datos'),
}).superRefine((data, context) => {
  if (!data.isAnonymous && !data.name) {
    context.addIssue({ code: z.ZodIssueCode.custom, path: ['name'], message: 'Ingresa tu nombre o selecciona aporte anónimo' });
  }
});

export type DonationForm = z.infer<typeof donationSchema>;


export const donationResolver = zodResolver(donationSchema);
