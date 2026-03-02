import React from 'react';
import { Upload, ScanLine } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export default function AIImport() {
  const { t } = useTranslation();

  return (
    <div className="space-y-8 max-w-2xl mx-auto text-center">
      <div className="bg-gradient-to-r from-orange-500 to-pink-500 text-white p-10 rounded-2xl shadow-lg">
        <ScanLine className="w-16 h-16 mx-auto mb-4" />
        <h1 className="text-3xl font-bold mb-2">{t('aiImport.title')}</h1>
        <p className="text-orange-100">{t('aiImport.subtitle')}</p>
      </div>

      <div className="border-2 border-dashed border-gray-300 rounded-lg p-12 hover:bg-gray-50 transition-colors cursor-pointer flex flex-col items-center">
        <div className="p-4 bg-gray-100 rounded-full mb-4">
          <Upload className="w-8 h-8 text-gray-400" />
        </div>
        <h3 className="text-lg font-medium text-gray-900">{t('aiImport.dropZone')}</h3>
        <p className="text-sm text-gray-500 mt-1">{t('aiImport.orClick')}</p>
        <p className="text-xs text-gray-400 mt-4">{t('aiImport.supportInfo')}</p>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 text-left">
        <h3 className="font-semibold text-gray-900 mb-4">{t('aiImport.howItWorks')}</h3>
        <ol className="list-decimal list-inside space-y-2 text-gray-600 text-sm">
          <li>{t('aiImport.step1')}</li>
          <li>{t('aiImport.step2')}</li>
          <li>{t('aiImport.step3')}</li>
          <li>{t('aiImport.step4')}</li>
        </ol>
      </div>
    </div>
  );
}
