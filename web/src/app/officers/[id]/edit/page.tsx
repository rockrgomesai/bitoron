'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { officerApi } from '@/lib/api/orgUnit';
import { orgUnitApi } from '@/lib/api/orgUnit';
import { officeApi } from '@/lib/api/office';
import { designationApi } from '@/lib/api/designation';
import { OrgUnit, OfficerProfile } from '@/types/orgUnit';
import { Office } from '@/types/office';
import { Designation } from '@/types/designation';
import { Button, Input } from '@/components/ui';
import { AppLayout } from '@/components/layout';
import { PhotoIcon } from '@heroicons/react/24/outline';

export default function EditOfficerPage() {
  const router = useRouter();
  const params = useParams();
  const officerId = params.id as string;
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [orgUnits, setOrgUnits] = useState<OrgUnit[]>([]);
  const [offices, setOffices] = useState<Office[]>([]);
  const [designations, setDesignations] = useState<Designation[]>([]);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);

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

  useEffect(() => {
    loadData();
  }, [officerId]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [officerData, orgUnitsRes, officesRes, designationsRes] = await Promise.all([
        officerApi.getById(officerId),
        orgUnitApi.getAll(),
        officeApi.getAll(),
        designationApi.getAll(),
      ]);

      setOrgUnits(orgUnitsRes.data || []);
      setOffices(officesRes.data || []);
      setDesignations(designationsRes.data || []);

      setFormData({
        name: officerData.name || '',
        orgUnit: officerData.orgUnit?._id || '',
        office: officerData.office?._id || '',
        designation: officerData.designation?._id || '',
        email: officerData.email || '',
        password: '',
        role: officerData.role || 'officer',
        phoneOffice: officerData.phoneOffice || '',
        intercom: officerData.intercom || '',
        roomNo: officerData.roomNo || '',
        mobile: officerData.mobile || '',
        fax: officerData.fax || '',
        photo: officerData.photo || '',
      });

      if (officerData.photo) {
        setPhotoPreview(officerData.photo);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load officer data');
    } finally {
      setLoading(false);
    }
  };

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        setPhotoPreview(base64);
        setFormData((prev) => ({ ...prev, photo: base64 }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!formData.name || !formData.orgUnit || !formData.office || !formData.designation || !formData.email) {
      setError('Please fill in all required fields');
      return;
    }

    try {
      setSaving(true);
      // Build payload, excluding empty password
      const payload: Record<string, any> = { ...formData };
      if (!payload.password) {
        delete payload.password;
      }
      await officerApi.update(officerId, payload);
      router.push('/officers');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to update officer');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <AppLayout>
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading officer data...</p>
          </div>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="max-w-3xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Edit Officer</h1>
          <p className="text-gray-600">Update officer information</p>
        </div>

        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="bg-white shadow rounded-lg p-6 space-y-6">
          {/* Photo Upload */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Photo</label>
            <div className="flex items-center gap-4">
              <div
                className="w-24 h-24 rounded-full bg-gray-100 flex items-center justify-center overflow-hidden border-2 border-dashed border-gray-300 cursor-pointer hover:border-blue-500"
                onClick={() => fileInputRef.current?.click()}
              >
                {photoPreview ? (
                  <img src={photoPreview} alt="Preview" className="w-full h-full object-cover" />
                ) : (
                  <PhotoIcon className="w-8 h-8 text-gray-400" />
                )}
              </div>
              <div>
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => fileInputRef.current?.click()}
                >
                  {photoPreview ? 'Change Photo' : 'Upload Photo'}
                </Button>
                {photoPreview && (
                  <button
                    type="button"
                    onClick={() => {
                      setPhotoPreview(null);
                      setFormData((prev) => ({ ...prev, photo: '' }));
                    }}
                    className="ml-2 text-sm text-red-600 hover:text-red-800"
                  >
                    Remove
                  </button>
                )}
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
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Name <span className="text-red-500">*</span>
            </label>
            <Input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="Enter officer name"
              required
            />
          </div>

          {/* Organization Unit */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Organization Unit <span className="text-red-500">*</span>
            </label>
            <select
              value={formData.orgUnit}
              onChange={(e) => setFormData({ ...formData, orgUnit: e.target.value })}
              className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            >
              <option value="">Select Organization Unit</option>
              {orgUnits.map((unit) => (
                <option key={unit._id} value={unit._id}>
                  {unit.name}
                </option>
              ))}
            </select>
          </div>

          {/* Office */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Office <span className="text-red-500">*</span>
            </label>
            <select
              value={formData.office}
              onChange={(e) => setFormData({ ...formData, office: e.target.value })}
              className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            >
              <option value="">Select Office</option>
              {offices.map((office) => (
                <option key={office._id} value={office._id}>
                  {office.name}
                </option>
              ))}
            </select>
          </div>

          {/* Designation */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Designation <span className="text-red-500">*</span>
            </label>
            <select
              value={formData.designation}
              onChange={(e) => setFormData({ ...formData, designation: e.target.value })}
              className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            >
              <option value="">Select Designation</option>
              {designations.map((designation) => (
                <option key={designation._id} value={designation._id}>
                  {designation.name}
                </option>
              ))}
            </select>
          </div>

          {/* Email */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Email <span className="text-red-500">*</span>
            </label>
            <Input
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              placeholder="Enter email address"
              required
            />
          </div>

          {/* Password & Role */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Password</label>
              <Input
                type="password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                placeholder="New password (leave blank to keep current)"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Role</label>
              <select
                value={formData.role}
                onChange={(e) => setFormData({ ...formData, role: e.target.value as 'officer' | 'store_keeper' | 'admin' })}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="officer">Officer</option>
                <option value="store_keeper">Store Keeper</option>
                <option value="admin">Admin</option>
              </select>
            </div>
          </div>

          {/* Contact Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Office Phone</label>
              <Input
                type="text"
                value={formData.phoneOffice}
                onChange={(e) => setFormData({ ...formData, phoneOffice: e.target.value })}
                placeholder="Office phone number"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Intercom</label>
              <Input
                type="text"
                value={formData.intercom}
                onChange={(e) => setFormData({ ...formData, intercom: e.target.value })}
                placeholder="Intercom number"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Room No</label>
              <Input
                type="text"
                value={formData.roomNo}
                onChange={(e) => setFormData({ ...formData, roomNo: e.target.value })}
                placeholder="Room number"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Mobile</label>
              <Input
                type="text"
                value={formData.mobile}
                onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
                placeholder="Mobile number"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Fax</label>
              <Input
                type="text"
                value={formData.fax}
                onChange={(e) => setFormData({ ...formData, fax: e.target.value })}
                placeholder="Fax number"
              />
            </div>
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
            <Button type="button" variant="secondary" onClick={() => router.push('/officers')}>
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
