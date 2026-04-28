'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { officerApi, orgUnitApi } from '@/lib/api/orgUnit';
import { officeApi } from '@/lib/api/office';
import { designationApi } from '@/lib/api/designation';
import { OrgUnit } from '@/types/orgUnit';
import { Office } from '@/types/office';
import { Designation } from '@/types/designation';
import { Button } from '@/components/ui';
import { AppLayout } from '@/components/layout';
import { PhotoIcon } from '@heroicons/react/24/outline';

export default function NewOfficerPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [orgUnits, setOrgUnits] = useState<OrgUnit[]>([]);
  const [offices, setOffices] = useState<Office[]>([]);
  const [designations, setDesignations] = useState<Designation[]>([]);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [formData, setFormData] = useState({
    name: '',
    orgUnit: '',
    office: '',
    designation: '',
    email: '',
    password: '',
    role: 'officer' as 'officer' | 'store_keeper' | 'admin',
    phoneOffice: '',
    intercom: '',
    roomNo: '',
    mobile: '',
    fax: '',
    photo: '',
  });
  const [error, setError] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [orgResult, officeResult, designationResult] = await Promise.all([
        orgUnitApi.getAll({ isActive: true }),
        officeApi.getAll({ isActive: true }),
        designationApi.getAll({ isActive: true }),
      ]);
      setOrgUnits(orgResult.data);
      setOffices(officeResult.data);
      setDesignations(designationResult.data);
    } catch (err) {
      console.error('Failed to load data:', err);
    }
  };

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        setPhotoPreview(base64);
        setFormData({ ...formData, photo: base64 });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const payload: Record<string, unknown> = {
        name: formData.name,
        orgUnit: formData.orgUnit,
        office: formData.office,
        designation: formData.designation,
        email: formData.email,
        role: formData.role,
      };

      // Add optional fields
      if (formData.password) payload.password = formData.password;
      if (formData.phoneOffice) payload.phoneOffice = formData.phoneOffice;
      if (formData.intercom) payload.intercom = formData.intercom;
      if (formData.roomNo) payload.roomNo = formData.roomNo;
      if (formData.mobile) payload.mobile = formData.mobile;
      if (formData.fax) payload.fax = formData.fax;
      if (formData.photo) payload.photo = formData.photo;

      await officerApi.create(payload);
      router.push('/officers');
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to create officer profile';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppLayout>
      <div className="max-w-3xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Add New Officer</h1>
          <p className="mt-1 text-sm text-gray-500">
            Create a new officer profile
          </p>
        </div>

        {error && (
          <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="bg-white shadow rounded-lg p-6 space-y-6">
          {/* Photo Upload */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Photo
            </label>
            <div className="flex items-center gap-4">
              <div 
                className="w-24 h-24 rounded-full bg-gray-100 flex items-center justify-center overflow-hidden border-2 border-gray-300 cursor-pointer hover:border-blue-500"
                onClick={() => fileInputRef.current?.click()}
              >
                {photoPreview ? (
                  <img src={photoPreview} alt="Preview" className="w-full h-full object-cover" />
                ) : (
                  <PhotoIcon className="w-10 h-10 text-gray-400" />
                )}
              </div>
              <div>
                <Button type="button" variant="secondary" onClick={() => fileInputRef.current?.click()}>
                  Upload Photo
                </Button>
                <p className="mt-1 text-xs text-gray-500">JPG, PNG up to 2MB</p>
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handlePhotoChange}
                className="hidden"
              />
            </div>
          </div>

          {/* Name */}
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
              Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              id="name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              required
            />
          </div>

          {/* Dropdowns Row */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Organization Unit */}
            <div>
              <label htmlFor="orgUnit" className="block text-sm font-medium text-gray-700 mb-2">
                Organization Unit <span className="text-red-500">*</span>
              </label>
              <select
                id="orgUnit"
                value={formData.orgUnit}
                onChange={(e) => setFormData({ ...formData, orgUnit: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                required
              >
                <option value="">Select...</option>
                {orgUnits.map((unit) => (
                  <option key={unit._id} value={unit._id}>
                    {unit.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Office */}
            <div>
              <label htmlFor="office" className="block text-sm font-medium text-gray-700 mb-2">
                Office <span className="text-red-500">*</span>
              </label>
              <select
                id="office"
                value={formData.office}
                onChange={(e) => setFormData({ ...formData, office: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                required
              >
                <option value="">Select...</option>
                {offices.map((office) => (
                  <option key={office._id} value={office._id}>
                    {office.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Designation & Email Row */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Designation */}
            <div>
              <label htmlFor="designation" className="block text-sm font-medium text-gray-700 mb-2">
                Designation <span className="text-red-500">*</span>
              </label>
              <select
                id="designation"
                value={formData.designation}
                onChange={(e) => setFormData({ ...formData, designation: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                required
              >
                <option value="">Select...</option>
                {designations.map((desig) => (
                  <option key={desig._id} value={desig._id}>
                    {desig.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Email */}
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                Email <span className="text-red-500">*</span>
              </label>
              <input
                type="email"
                id="email"
                name="officer-email"
                autoComplete="off"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                required
              />
            </div>
          </div>

          {/* Password & Role Row */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Password */}
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
                Password
              </label>
              <input
                type="password"
                id="password"
                name="officer-password"
                autoComplete="new-password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="New password (leave blank to keep current)"
              />
            </div>

            {/* Role */}
            <div>
              <label htmlFor="role" className="block text-sm font-medium text-gray-700 mb-2">
                Role
              </label>
              <select
                id="role"
                value={formData.role}
                onChange={(e) => setFormData({ ...formData, role: e.target.value as 'officer' | 'store_keeper' | 'admin' })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="officer">Officer</option>
                <option value="store_keeper">Store Keeper</option>
                <option value="admin">Admin</option>
              </select>
            </div>
          </div>

          {/* Contact Info Row */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label htmlFor="phoneOffice" className="block text-sm font-medium text-gray-700 mb-2">
                Office Phone
              </label>
              <input
                type="text"
                id="phoneOffice"
                value={formData.phoneOffice}
                onChange={(e) => setFormData({ ...formData, phoneOffice: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            <div>
              <label htmlFor="intercom" className="block text-sm font-medium text-gray-700 mb-2">
                Intercom
              </label>
              <input
                type="text"
                id="intercom"
                value={formData.intercom}
                onChange={(e) => setFormData({ ...formData, intercom: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            <div>
              <label htmlFor="roomNo" className="block text-sm font-medium text-gray-700 mb-2">
                Room No
              </label>
              <input
                type="text"
                id="roomNo"
                value={formData.roomNo}
                onChange={(e) => setFormData({ ...formData, roomNo: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
          </div>

          {/* More Contact Row */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="mobile" className="block text-sm font-medium text-gray-700 mb-2">
                Mobile
              </label>
              <input
                type="text"
                id="mobile"
                value={formData.mobile}
                onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            <div>
              <label htmlFor="fax" className="block text-sm font-medium text-gray-700 mb-2">
                Fax
              </label>
              <input
                type="text"
                id="fax"
                value={formData.fax}
                onChange={(e) => setFormData({ ...formData, fax: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
          </div>

          <div className="flex justify-end gap-4 pt-4 border-t">
            <Button type="button" variant="secondary" onClick={() => router.push('/officers')}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Creating...' : 'Create Officer'}
            </Button>
          </div>
        </form>
      </div>
    </AppLayout>
  );
}
