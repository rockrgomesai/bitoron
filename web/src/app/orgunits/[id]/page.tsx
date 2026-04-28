'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { orgUnitApi } from '@/lib/api/orgUnit';
import { OrgUnit } from '@/types/orgUnit';
import { Button } from '@/components/ui';
import { AppLayout } from '@/components/layout';
import {
  ArrowLeftIcon,
  PencilIcon,
  BuildingOffice2Icon,
  MapPinIcon,
  PhoneIcon,
  EnvelopeIcon,
  CalendarIcon,
} from '@heroicons/react/24/outline';

export default function OrgUnitViewPage() {
  const params = useParams();
  const router = useRouter();
  const [orgUnit, setOrgUnit] = useState<OrgUnit | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (params.id) {
      loadOrgUnit(params.id as string);
    }
  }, [params.id]);

  const loadOrgUnit = async (id: string) => {
    try {
      setLoading(true);
      const data = await orgUnitApi.getById(id);
      setOrgUnit(data);
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      setError(error.response?.data?.message || 'Failed to load organization unit');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <AppLayout>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      </AppLayout>
    );
  }

  if (error || !orgUnit) {
    return (
      <AppLayout>
        <div className="text-center py-12">
          <p className="text-red-600 mb-4">{error || 'Organization unit not found'}</p>
          <Button variant="secondary" onClick={() => router.push('/orgunits')}>
            Back to Organization Units
          </Button>
        </div>
      </AppLayout>
    );
  }

  const typeColors: Record<string, string> = {
    HQ: 'bg-purple-100 text-purple-800',
    Division: 'bg-blue-100 text-blue-800',
    Office: 'bg-green-100 text-green-800',
    Section: 'bg-yellow-100 text-yellow-800',
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-start">
          <div className="flex items-center gap-4">
            <button
              onClick={() => router.back()}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              title="Go back"
            >
              <ArrowLeftIcon className="h-5 w-5 text-gray-600" />
            </button>
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-2xl font-bold text-gray-900">{orgUnit.name}</h1>
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${typeColors[orgUnit.type] || 'bg-gray-100 text-gray-800'}`}>
                  {orgUnit.type}
                </span>
              </div>
              {orgUnit.code && (
                <p className="text-gray-600 mt-1">Code: {orgUnit.code}</p>
              )}
            </div>
          </div>
          <Link href={`/orgunits/${orgUnit._id}/edit`}>
            <Button>
              <PencilIcon className="h-5 w-5 mr-2" />
              Edit
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Info Card */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex justify-center mb-4">
                <div className="w-24 h-24 rounded-full bg-gray-100 flex items-center justify-center">
                  <BuildingOffice2Icon className="w-12 h-12 text-gray-400" />
                </div>
              </div>
              <h2 className="text-xl font-semibold text-gray-900 text-center">{orgUnit.name}</h2>
              <p className="text-gray-600 text-center">{orgUnit.type} - Level {orgUnit.level}</p>
              <div className="mt-4 flex justify-center">
                <span
                  className={`inline-flex px-3 py-1 rounded-full text-sm font-medium ${
                    orgUnit.isActive
                      ? 'bg-green-100 text-green-800'
                      : 'bg-red-100 text-red-800'
                  }`}
                >
                  {orgUnit.isActive ? 'Active' : 'Inactive'}
                </span>
              </div>
            </div>
          </div>

          {/* Details */}
          <div className="lg:col-span-2 space-y-6">
            {/* Hierarchy */}
            {orgUnit.parentUnit && (
              <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Parent Organization</h3>
                <Link 
                  href={`/orgunits/${orgUnit.parentUnit._id}`}
                  className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <BuildingOffice2Icon className="h-8 w-8 text-gray-400" />
                  <div>
                    <p className="font-medium text-gray-900">{orgUnit.parentUnit.name}</p>
                    <p className="text-sm text-gray-600">{orgUnit.parentUnit.type}</p>
                  </div>
                </Link>
              </div>
            )}

            {/* Contact Information */}
            {(orgUnit.contactInfo?.phone || orgUnit.contactInfo?.email || orgUnit.contactInfo?.fax) && (
              <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Contact Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {orgUnit.contactInfo.phone && (
                    <div className="flex items-center gap-3">
                      <PhoneIcon className="h-5 w-5 text-gray-400" />
                      <div>
                        <p className="text-sm text-gray-500">Phone</p>
                        <p className="text-gray-900">{orgUnit.contactInfo.phone}</p>
                      </div>
                    </div>
                  )}
                  {orgUnit.contactInfo.email && (
                    <div className="flex items-center gap-3">
                      <EnvelopeIcon className="h-5 w-5 text-gray-400" />
                      <div>
                        <p className="text-sm text-gray-500">Email</p>
                        <p className="text-gray-900">{orgUnit.contactInfo.email}</p>
                      </div>
                    </div>
                  )}
                  {orgUnit.contactInfo.fax && (
                    <div className="flex items-center gap-3">
                      <PhoneIcon className="h-5 w-5 text-gray-400" />
                      <div>
                        <p className="text-sm text-gray-500">Fax</p>
                        <p className="text-gray-900">{orgUnit.contactInfo.fax}</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Address */}
            {(orgUnit.address?.street || orgUnit.address?.city || orgUnit.address?.district) && (
              <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Address</h3>
                <div className="flex items-start gap-3">
                  <MapPinIcon className="h-5 w-5 text-gray-400 mt-1" />
                  <div>
                    {orgUnit.address.street && <p className="text-gray-900">{orgUnit.address.street}</p>}
                    <p className="text-gray-900">
                      {[orgUnit.address.city, orgUnit.address.district, orgUnit.address.province]
                        .filter(Boolean)
                        .join(', ')}
                    </p>
                    {orgUnit.address.postalCode && (
                      <p className="text-gray-600">{orgUnit.address.postalCode}</p>
                    )}
                    {orgUnit.address.country && (
                      <p className="text-gray-600">{orgUnit.address.country}</p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Head Officer */}
            {orgUnit.headOfficer && (
              <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Head Officer</h3>
                <Link 
                  href={`/officers/${orgUnit.headOfficer._id}`}
                  className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center">
                    <span className="text-gray-600 font-medium">
                      {orgUnit.headOfficer.name.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{orgUnit.headOfficer.name}</p>
                  </div>
                </Link>
              </div>
            )}

            {/* Metadata */}
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Record Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                {orgUnit.establishedDate && (
                  <div className="flex items-center gap-3">
                    <CalendarIcon className="h-5 w-5 text-gray-400" />
                    <div>
                      <p className="text-gray-500">Established Date</p>
                      <p className="text-gray-900">
                        {new Date(orgUnit.establishedDate).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                )}
                <div>
                  <p className="text-gray-500">Created At</p>
                  <p className="text-gray-900">
                    {new Date(orgUnit.createdAt).toLocaleString()}
                  </p>
                </div>
                <div>
                  <p className="text-gray-500">Last Updated</p>
                  <p className="text-gray-900">
                    {new Date(orgUnit.updatedAt).toLocaleString()}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
