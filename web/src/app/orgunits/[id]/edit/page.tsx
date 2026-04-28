'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { orgUnitApi } from '@/lib/api/orgUnit';
import { OrgUnit, OrgUnitType } from '@/types/orgUnit';
import { Button } from '@/components/ui';
import { AppLayout } from '@/components/layout';

const orgUnitTypes: OrgUnitType[] = ['HQ', 'Division', 'Office', 'Section'];

export default function EditOrgUnitPage() {
  const params = useParams();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [parentUnits, setParentUnits] = useState<OrgUnit[]>([]);
  const [formData, setFormData] = useState({
    name: '',
    code: '',
    type: 'Office' as OrgUnitType,
    parentUnit: '',
    isActive: true,
    address: {
      street: '',
      city: '',
      district: '',
      province: '',
      country: 'Bangladesh',
      postalCode: '',
    },
    contactInfo: {
      phone: '',
      email: '',
      fax: '',
    },
  });
  const [error, setError] = useState('');

  useEffect(() => {
    if (params.id) {
      loadOrgUnit(params.id as string);
      loadParentUnits();
    }
  }, [params.id]);

  const loadOrgUnit = async (id: string) => {
    try {
      setLoading(true);
      const orgUnit = await orgUnitApi.getById(id);
      setFormData({
        name: orgUnit.name || '',
        code: orgUnit.code || '',
        type: orgUnit.type || 'Office',
        parentUnit: orgUnit.parentUnit?._id || '',
        isActive: orgUnit.isActive ?? true,
        address: {
          street: orgUnit.address?.street || '',
          city: orgUnit.address?.city || '',
          district: orgUnit.address?.district || '',
          province: orgUnit.address?.province || '',
          country: orgUnit.address?.country || 'Bangladesh',
          postalCode: orgUnit.address?.postalCode || '',
        },
        contactInfo: {
          phone: orgUnit.contactInfo?.phone || '',
          email: orgUnit.contactInfo?.email || '',
          fax: orgUnit.contactInfo?.fax || '',
        },
      });
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      setError(error.response?.data?.message || 'Failed to load organization unit');
    } finally {
      setLoading(false);
    }
  };

  const loadParentUnits = async () => {
    try {
      const result = await orgUnitApi.getAll({ isActive: true });
      // Filter out the current org unit to prevent self-reference
      setParentUnits(result.data.filter(u => u._id !== params.id));
    } catch (err) {
      console.error('Failed to load parent units:', err);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSaving(true);

    try {
      const levelMap: Record<string, number> = {
        'HQ': 0,
        'Division': 1,
        'Office': 2,
        'Section': 3,
      };
      
      const cleanAddress: Record<string, string> = {};
      if (formData.address.street) cleanAddress.street = formData.address.street;
      if (formData.address.city) cleanAddress.city = formData.address.city;
      if (formData.address.district) cleanAddress.district = formData.address.district;
      if (formData.address.province) cleanAddress.province = formData.address.province;
      if (formData.address.country) cleanAddress.country = formData.address.country;
      if (formData.address.postalCode) cleanAddress.postalCode = formData.address.postalCode;
      
      const cleanContactInfo: Record<string, string> = {};
      if (formData.contactInfo.phone) cleanContactInfo.phone = formData.contactInfo.phone;
      if (formData.contactInfo.email) cleanContactInfo.email = formData.contactInfo.email;
      if (formData.contactInfo.fax) cleanContactInfo.fax = formData.contactInfo.fax;
      
      const payload: Record<string, unknown> = {
        name: formData.name,
        type: formData.type,
        level: levelMap[formData.type] || 0,
        isActive: formData.isActive,
      };
      
      if (formData.code) payload.code = formData.code;
      if (formData.parentUnit) {
        payload.parentUnit = formData.parentUnit;
      } else {
        payload.parentUnit = null;
      }
      if (Object.keys(cleanAddress).length > 0) payload.address = cleanAddress;
      if (Object.keys(cleanContactInfo).length > 0) payload.contactInfo = cleanContactInfo;
      
      await orgUnitApi.update(params.id as string, payload);
      router.push(`/orgunits/${params.id}`);
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      setError(error.response?.data?.message || 'Failed to update organization unit');
    } finally {
      setSaving(false);
    }
  };

  const handleChange = (field: string, value: string | boolean) => {
    if (field.includes('.')) {
      const [parent, child] = field.split('.');
      setFormData((prev) => ({
        ...prev,
        [parent]: {
          ...(prev[parent as keyof typeof prev] as Record<string, string>),
          [child]: value,
        },
      }));
    } else {
      setFormData((prev) => ({ ...prev, [field]: value }));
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

  return (
    <AppLayout>
      <div className="max-w-3xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Edit Organization Unit</h1>
          <p className="text-gray-600 mt-1">Update organization unit details</p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="bg-white shadow-md rounded-lg p-6 space-y-6">
          {/* Basic Information */}
          <div>
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Basic Information</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => handleChange('name', e.target.value)}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500 text-gray-900 bg-white"
                  required
                  placeholder="e.g., Administrative Division"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Code
                </label>
                <input
                  type="text"
                  value={formData.code}
                  onChange={(e) => handleChange('code', e.target.value.toUpperCase())}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500 text-gray-900 bg-white"
                  placeholder="e.g., ADMIN-DIV (optional)"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Type <span className="text-red-500">*</span>
                </label>
                <select
                  value={formData.type}
                  onChange={(e) => handleChange('type', e.target.value)}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500 text-gray-900 bg-white"
                  required
                >
                  {orgUnitTypes.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Parent Unit
                </label>
                <select
                  value={formData.parentUnit}
                  onChange={(e) => handleChange('parentUnit', e.target.value)}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500 text-gray-900 bg-white"
                >
                  <option value="">None (Top Level)</option>
                  {parentUnits.map((unit) => (
                    <option key={unit._id} value={unit._id}>
                      {unit.name} {unit.code ? `(${unit.code})` : ''}
                    </option>
                  ))}
                </select>
              </div>
              <div className="md:col-span-2">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={formData.isActive}
                    onChange={(e) => handleChange('isActive', e.target.checked)}
                    className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                  />
                  <span className="text-sm font-medium text-gray-700">Active</span>
                </label>
              </div>
            </div>
          </div>

          {/* Address */}
          <div>
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Address</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Street</label>
                <input
                  type="text"
                  value={formData.address.street}
                  onChange={(e) => handleChange('address.street', e.target.value)}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500 text-gray-900 bg-white"
                  placeholder="Street address"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">City</label>
                <input
                  type="text"
                  value={formData.address.city}
                  onChange={(e) => handleChange('address.city', e.target.value)}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500 text-gray-900 bg-white"
                  placeholder="City"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">District</label>
                <input
                  type="text"
                  value={formData.address.district}
                  onChange={(e) => handleChange('address.district', e.target.value)}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500 text-gray-900 bg-white"
                  placeholder="District"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Province</label>
                <input
                  type="text"
                  value={formData.address.province}
                  onChange={(e) => handleChange('address.province', e.target.value)}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500 text-gray-900 bg-white"
                  placeholder="Province"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Postal Code</label>
                <input
                  type="text"
                  value={formData.address.postalCode}
                  onChange={(e) => handleChange('address.postalCode', e.target.value)}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500 text-gray-900 bg-white"
                  placeholder="Postal code"
                />
              </div>
            </div>
          </div>

          {/* Contact Information */}
          <div>
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Contact Information</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                <input
                  type="tel"
                  value={formData.contactInfo.phone}
                  onChange={(e) => handleChange('contactInfo.phone', e.target.value)}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500 text-gray-900 bg-white"
                  placeholder="+880-1XXXXXXXXX"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <input
                  type="email"
                  value={formData.contactInfo.email}
                  onChange={(e) => handleChange('contactInfo.email', e.target.value)}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500 text-gray-900 bg-white"
                  placeholder="email@bfsa.gov.bd"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Fax</label>
                <input
                  type="tel"
                  value={formData.contactInfo.fax}
                  onChange={(e) => handleChange('contactInfo.fax', e.target.value)}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500 text-gray-900 bg-white"
                  placeholder="+880-2-XXXXXXX"
                />
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex justify-end space-x-4 pt-4 border-t">
            <Button
              type="button"
              variant="outline"
              onClick={() => router.push(`/orgunits/${params.id}`)}
              disabled={saving}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? 'Saving...' : 'Save Changes'}
            </Button>
          </div>
        </form>
      </div>
    </AppLayout>
  );
}
