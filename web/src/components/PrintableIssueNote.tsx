'use client';

import { IssueNote } from '@/types/inventory';

interface PrintableIssueNoteProps {
  issueNote: IssueNote;
}

export function PrintableIssueNote({ issueNote }: PrintableIssueNoteProps) {
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="print-container">
      {/* Print Button (hidden when printing) */}
      <div className="no-print mb-4">
        <button
          onClick={handlePrint}
          className="bg-primary-600 text-white px-6 py-2 rounded-md hover:bg-primary-700"
        >
          Print Issue Voucher
        </button>
      </div>

      {/* A4 Printable Document */}
      <div className="a4-page bg-white p-12 shadow-lg mx-auto">
        {/* Header */}
        <div className="text-center mb-8 border-b-2 border-gray-800 pb-4">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            GOVERNMENT OF NEPAL
          </h1>
          <h2 className="text-xl font-semibold text-gray-800 mb-1">
            {issueNote.issuingOrgUnit.name}
          </h2>
          <h3 className="text-lg font-medium text-gray-700">
            STOCK ISSUE VOUCHER
          </h3>
        </div>

        {/* Document Info */}
        <div className="grid grid-cols-2 gap-x-8 gap-y-2 mb-6 text-sm">
          <div className="flex">
            <span className="font-semibold w-40">Issue Number:</span>
            <span>{issueNote.issueNumber}</span>
          </div>
          <div className="flex">
            <span className="font-semibold w-40">Fiscal Year:</span>
            <span>{issueNote.fiscalYear}</span>
          </div>
          <div className="flex">
            <span className="font-semibold w-40">Issue Date:</span>
            <span>{new Date(issueNote.issueDate).toLocaleDateString()}</span>
          </div>
          <div className="flex">
            <span className="font-semibold w-40">Reference:</span>
            <span>{issueNote.demandNote.demandNumber}</span>
          </div>
          <div className="flex col-span-2">
            <span className="font-semibold w-40">Purpose:</span>
            <span>{issueNote.demandNote.purpose}</span>
          </div>
        </div>

        {/* Units Info */}
        <div className="grid grid-cols-2 gap-8 mb-6 p-4 bg-gray-50 rounded">
          <div>
            <h4 className="font-semibold text-sm mb-2">Issuing Unit:</h4>
            <p className="text-sm">{issueNote.issuingOrgUnit.name}</p>
            <p className="text-xs text-gray-600">Code: {issueNote.issuingOrgUnit.code}</p>
            <p className="text-xs mt-2">
              <span className="font-medium">Issuing Officer:</span>{' '}
              {issueNote.issuingOfficer.name.full}
            </p>
            <p className="text-xs text-gray-600">{issueNote.issuingOfficer.rank}</p>
          </div>
          <div>
            <h4 className="font-semibold text-sm mb-2">Receiving Unit:</h4>
            <p className="text-sm">{issueNote.receivingOrgUnit.name}</p>
            <p className="text-xs text-gray-600">Code: {issueNote.receivingOrgUnit.code}</p>
            <p className="text-xs mt-2">
              <span className="font-medium">Receiving Officer:</span>{' '}
              {issueNote.receivingOfficer.name.full}
            </p>
            <p className="text-xs text-gray-600">{issueNote.receivingOfficer.rank}</p>
          </div>
        </div>

        {/* Items Table */}
        <div className="mb-8">
          <h4 className="font-semibold text-sm mb-3">Issued Items:</h4>
          <table className="w-full border-collapse border border-gray-800 text-sm">
            <thead>
              <tr className="bg-gray-100">
                <th className="border border-gray-800 px-3 py-2 text-left w-12">S.N.</th>
                <th className="border border-gray-800 px-3 py-2 text-left">Item Code</th>
                <th className="border border-gray-800 px-3 py-2 text-left">Item Name</th>
                <th className="border border-gray-800 px-3 py-2 text-left">Specification</th>
                <th className="border border-gray-800 px-3 py-2 text-center">Unit</th>
                <th className="border border-gray-800 px-3 py-2 text-right">Quantity</th>
                <th className="border border-gray-800 px-3 py-2 text-left">Batch No.</th>
                <th className="border border-gray-800 px-3 py-2 text-left">Remarks</th>
              </tr>
            </thead>
            <tbody>
              {issueNote.items.map((item, index) => (
                <tr key={index}>
                  <td className="border border-gray-800 px-3 py-2 text-center">
                    {index + 1}
                  </td>
                  <td className="border border-gray-800 px-3 py-2">{item.itemCode}</td>
                  <td className="border border-gray-800 px-3 py-2">{item.itemName}</td>
                  <td className="border border-gray-800 px-3 py-2">
                    {item.specification || '-'}
                  </td>
                  <td className="border border-gray-800 px-3 py-2 text-center">
                    {item.unit}
                  </td>
                  <td className="border border-gray-800 px-3 py-2 text-right font-medium">
                    {item.issuedQuantity}
                  </td>
                  <td className="border border-gray-800 px-3 py-2">
                    {item.batchNumber || '-'}
                  </td>
                  <td className="border border-gray-800 px-3 py-2">
                    {item.remarks || '-'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Remarks */}
        {issueNote.remarks && (
          <div className="mb-6">
            <h4 className="font-semibold text-sm mb-2">Remarks:</h4>
            <p className="text-sm text-gray-700 border border-gray-300 p-3 rounded">
              {issueNote.remarks}
            </p>
          </div>
        )}

        {/* Signatures */}
        <div className="grid grid-cols-2 gap-12 mt-16 text-sm">
          <div className="text-center">
            <div className="border-t border-gray-800 pt-2 mt-16">
              <p className="font-semibold">Issued By</p>
              <p className="text-xs mt-1">{issueNote.issuingOfficer.name.full}</p>
              <p className="text-xs">{issueNote.issuingOfficer.rank}</p>
              <p className="text-xs">{issueNote.issuingOrgUnit.name}</p>
              <p className="text-xs mt-2">
                Date: {new Date(issueNote.issueDate).toLocaleDateString()}
              </p>
            </div>
          </div>

          <div className="text-center">
            <div className="border-t border-gray-800 pt-2 mt-16">
              <p className="font-semibold">Received By</p>
              <p className="text-xs mt-1">{issueNote.receivingOfficer.name.full}</p>
              <p className="text-xs">{issueNote.receivingOfficer.rank}</p>
              <p className="text-xs">{issueNote.receivingOrgUnit.name}</p>
              {issueNote.receivedDate && (
                <p className="text-xs mt-2">
                  Date: {new Date(issueNote.receivedDate).toLocaleDateString()}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Declaration */}
        <div className="mt-12 p-4 bg-gray-50 rounded text-xs">
          <p className="font-semibold mb-2">Declaration:</p>
          <p>
            I hereby certify that the above-mentioned items have been received in good condition
            and as per the specifications mentioned in the demand note. The quantities and
            condition have been verified.
          </p>
        </div>

        {/* Footer */}
        <div className="mt-8 text-center text-xs text-gray-600 border-t border-gray-300 pt-4">
          <p>This is a computer-generated document. Signature required for validity.</p>
          <p>Document ID: {issueNote._id}</p>
        </div>
      </div>

      {/* Print Styles */}
      <style jsx>{`
        @media print {
          .no-print {
            display: none !important;
          }
          .a4-page {
            box-shadow: none;
            margin: 0;
            padding: 1cm;
          }
          @page {
            size: A4;
            margin: 1cm;
          }
        }
        .a4-page {
          width: 210mm;
          min-height: 297mm;
        }
      `}</style>
    </div>
  );
}
