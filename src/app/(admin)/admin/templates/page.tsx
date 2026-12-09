import React from 'react';
import prisma from '@/lib/prisma';
import { getAllCatalogTemplatesAsync, getTrashedTemplatesAsync } from '@/lib/templatesService';
import TemplatesManagerClient from './TemplatesManagerClient';

export const dynamic = 'force-dynamic';

export default async function AdminTemplatesPage() {
  const [dbTemplates, catalogTemplates, trashedTemplates] = await Promise.all([
    prisma.template.findMany({
      orderBy: { displayOrder: 'asc' },
      include: {
        sites: {
          select: { id: true },
        },
        purchases: {
          select: { id: true },
        },
      },
    }),
    getAllCatalogTemplatesAsync(),
    getTrashedTemplatesAsync(),
  ]);

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <TemplatesManagerClient
        initialDbTemplates={JSON.parse(JSON.stringify(dbTemplates))}
        initialCatalogTemplates={catalogTemplates}
        initialTrashedTemplates={trashedTemplates}
        initialHarvestedTemplates={[]}
      />
    </div>
  );
}
