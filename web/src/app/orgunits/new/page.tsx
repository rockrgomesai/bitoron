'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { orgUnitApi } from '@/lib/api/orgUnit';
import { OrgUnit, OrgUnitType } from '@/types/orgUnit';
import { Button } from '@/components/ui';
import { AppLayout } from '@/components/layout';

const orgUnitTypes: OrgUnitType[] = ['HQ', 'Division', 'Office', 'Section'];

export default function NewOrgUnitPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [parentUnits, setParentUnits] = useState<OrgUnit[]>([]);
  const [formData, setFormData] = useState({
    name: '',
    code: '',
    type: 'Office' as OrgUnitType,
    parentUnit: '',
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
    loadParentUnits();
  }, []);

  const loadParentUnits = async () => {
    try {
      const result = await orgUnitApi.getAll({ isActive: true });
      setParentUnits(result.data);
    } catch (err) {
      console.error('Failed to load parent units:', err);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // Calculate level based on type
      const levelMap: Record<string, number> = {
        'HQ': 0,
        'Division': 1,
        'Office': 2,
        'Section': 3,
      };
      
      // Clean up address - only include non-empty fields
      const cleanAddress: Record<string, string> = {};
      if (formData.address.street) cleanAddress.street = formData.address.street;
      if (formData.address.city) cleanAddress.city = formData.address.city;
      if (formData.address.district) cleanAddress.district = formData.address.district;
      if (formData.address.province) cleanAddress.province = formData.address.province;
      if (formData.address.country) cleanAddress.country = formData.address.country;
      if (formData.address.postalCode) cleanAddress.postalCode = formData.address.postalCode;
      
      // Clean up contactInfo - only include non-empty fields
      const cleanContactInfo: Record<string, string> = {};
      if (formData.contactInfo.phone) cleanContactInfo.phone = formData.contactInfo.phone;
      if (formData.contactInfo.email) cleanContactInfo.email = formData.contactInfo.email;
      if (formData.contactInfo.fax) cleanContactInfo.fax = formData.contactInfo.fax;
      
      const payload: Record<string, unknown> = {
        name: formData.name,
        type: formData.type,
        level: levelMap[formData.type] || 0,
      };
      
      // Only include optional fields if they have values
      if (formData.code) payload.code = formData.code;
      if (formData.parentUnit) payload.parentUnit = formData.parentUnit;
      if (Object.keys(cleanAddress).length > 0) payload.address = cleanAddress;
      if (Object.keys(cleanContactInfo).length > 0) payload.contactInfo = cleanContactInfo;
      
      await orgUnitApi.create(payload);
      router.push('/orgunits');
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to create organization unit';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field: string, value: string) => {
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

  return (
    <AppLayout>
      <div className="max-w-3xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Add Organization Unit</h1>
          <p className="text-gray-600 mt-1">Create a new organization unit in the hierarchy</p>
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
                      {unit.name} ({unit.code})
                    </option>
                  ))}
                </select>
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
                  placeholder="+977-1-XXXXXXX"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <input
                  type="email"
                  value={formData.contactInfo.email}
                  onChange={(e) => handleChange('contactInfo.email', e.target.value)}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500 text-gray-900 bg-white"
                  placeholder="email@example.gov.np"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Fax</label>
                <input
                  type="tel"
                  value={formData.contactInfo.fax}
                  onChange={(e) => handleChange('contactInfo.fax', e.target.value)}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500 text-gray-900 bg-white"
                  placeholder="+977-1-XXXXXXX"
                />
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex justify-end space-x-4 pt-4 border-t">
            <Button
              type="button"
              variant="outline"
              onClick={() => router.push('/orgunits')}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Creating...' : 'Create Organization Unit'}
            </Button>
          </div>
        </form>
      </div>
    </AppLayout>
  );
}
