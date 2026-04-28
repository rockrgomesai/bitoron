'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { officerApi } from '@/lib/api/orgUnit';
import { OfficerProfile } from '@/types/orgUnit';
import { Button } from '@/components/ui';
import { AppLayout } from '@/components/layout';
import {
  ArrowLeftIcon,
  PencilIcon,
  UserCircleIcon,
  EnvelopeIcon,
  PhoneIcon,
  BuildingOfficeIcon,
  MapPinIcon,
} from '@heroicons/react/24/outline';

export default function OfficerViewPage() {
  const params = useParams();
  const router = useRouter();
  const [officer, setOfficer] = useState<OfficerProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (params.id) {
      loadOfficer(params.id as string);
    }
  }, [params.id]);

  const loadOfficer = async (id: string) => {
    try {
      setLoading(true);
      const data = await officerApi.getById(id);
      setOfficer(data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load officer');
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

  if (error || !officer) {
    return (
      <AppLayout>
        <div className="text-center py-12">
          <p className="text-red-600 mb-4">{error || 'Officer not found'}</p>
          <Button variant="secondary" onClick={() => router.push('/officers')}>
            Back to Officers
          </Button>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-start">
          <div className="flex items-center gap-4">
            <button
              onClick={() => router.back()}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ArrowLeftIcon className="h-5 w-5 text-gray-600" />
            </button>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{officer.name}</h1>
              <p className="text-gray-600">{officer.designation?.name}</p>
            </div>
          </div>
          <Link href={`/officers/${officer._id}/edit`}>
            <Button>
              <PencilIcon className="h-5 w-5 mr-2" />
              Edit
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Profile Card */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow p-6 text-center">
              <div className="flex justify-center mb-4">
                {officer.photo ? (
                  <img
                    src={officer.photo}
                    alt={officer.name}
                    className="w-32 h-32 rounded-full object-cover"
                  />
                ) : (
                  <UserCircleIcon className="w-32 h-32 text-gray-300" />
                )}
              </div>
              <h2 className="text-xl font-semibold text-gray-900">{officer.name}</h2>
              <p className="text-gray-600">{officer.designation?.name}</p>
              <div className="mt-4">
                <span
                  className={`inline-flex px-3 py-1 rounded-full text-sm font-medium ${
                    officer.isActive
                      ? 'bg-green-100 text-green-800'
                      : 'bg-red-100 text-red-800'
                  }`}
                >
                  {officer.isActive ? 'Active' : 'Inactive'}
                </span>
              </div>
              <div className="mt-2">
                <span className="inline-flex px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800 capitalize">
                  {officer.role?.replace('_', ' ')}
                </span>
              </div>
            </div>
          </div>

          {/* Details */}
          <div className="lg:col-span-2 space-y-6">
            {/* Contact Information */}
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Contact Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-center gap-3">
                  <EnvelopeIcon className="h-5 w-5 text-gray-400" />
                  <div>
                    <p className="text-sm text-gray-500">Email</p>
                    <p className="text-gray-900">{officer.email || '-'}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <PhoneIcon className="h-5 w-5 text-gray-400" />
                  <div>
                    <p className="text-sm text-gray-500">Mobile</p>
                    <p className="text-gray-900">{officer.mobile || '-'}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <PhoneIcon className="h-5 w-5 text-gray-400" />
                  <div>
                    <p className="text-sm text-gray-500">Office Phone</p>
                    <p className="text-gray-900">{officer.phoneOffice || '-'}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <PhoneIcon className="h-5 w-5 text-gray-400" />
                  <div>
                    <p className="text-sm text-gray-500">Intercom</p>
                    <p className="text-gray-900">{officer.intercom || '-'}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <PhoneIcon className="h-5 w-5 text-gray-400" />
                  <div>
                    <p className="text-sm text-gray-500">Fax</p>
                    <p className="text-gray-900">{officer.fax || '-'}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <MapPinIcon className="h-5 w-5 text-gray-400" />
                  <div>
                    <p className="text-sm text-gray-500">Room No</p>
                    <p className="text-gray-900">{officer.roomNo || '-'}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Organization Information */}
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Organization</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-center gap-3">
                  <BuildingOfficeIcon className="h-5 w-5 text-gray-400" />
                  <div>
                    <p className="text-sm text-gray-500">Organization Unit</p>
                    <p className="text-gray-900">{officer.orgUnit?.name || '-'}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <BuildingOfficeIcon className="h-5 w-5 text-gray-400" />
                  <div>
                    <p className="text-sm text-gray-500">Office</p>
                    <p className="text-gray-900">{officer.office?.name || '-'}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Metadata */}
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Record Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-gray-500">Created At</p>
                  <p className="text-gray-900">
                    {new Date(officer.createdAt).toLocaleString()}
                  </p>
                </div>
                <div>
                  <p className="text-gray-500">Last Updated</p>
                  <p className="text-gray-900">
                    {new Date(officer.updatedAt).toLocaleString()}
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
