import { Siren, Phone, ShieldAlert, Activity } from 'lucide-react';

const Emergency = () => {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Emergency Control</h1>
          <p className="text-gray-500 text-sm mt-1">Manage SOS alerts and safety protocols</p>
        </div>
        <button className="px-6 py-2 bg-red-600 text-white font-bold rounded-lg hover:bg-red-700 animate-pulse transition-colors shadow-lg shadow-red-500/30 border border-red-500">
          BROADCAST ALERT
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
         <div className="bg-red-50 p-6 rounded-2xl border border-red-100">
           <div className="flex items-center gap-3 text-red-700 mb-2">
             <Siren className="w-6 h-6" />
             <h3 className="font-bold">Active SOS</h3>
           </div>
           <p className="text-3xl font-bold text-red-800">0</p>
           <p className="text-sm text-red-600 mt-1">No active reports</p>
         </div>
         
         <div className="bg-blue-50 p-6 rounded-2xl border border-blue-100">
           <div className="flex items-center gap-3 text-blue-700 mb-2">
             <ShieldAlert className="w-6 h-6" />
             <h3 className="font-bold">Safety Status</h3>
           </div>
           <p className="text-xl font-bold text-blue-800">Normal</p>
           <p className="text-sm text-blue-600 mt-1">Campus secure</p>
         </div>

         <div className="bg-green-50 p-6 rounded-2xl border border-green-100">
           <div className="flex items-center gap-3 text-green-700 mb-2">
             <Activity className="w-6 h-6" />
             <h3 className="font-bold">Medical</h3>
           </div>
           <p className="text-xl font-bold text-green-800">Available</p>
           <p className="text-sm text-green-600 mt-1">2 Units on standby</p>
         </div>

          <div className="bg-gray-50 p-6 rounded-2xl border border-gray-200">
           <div className="flex items-center gap-3 text-gray-700 mb-2">
             <Phone className="w-6 h-6" />
             <h3 className="font-bold">Helpline</h3>
           </div>
           <p className="text-xl font-bold text-gray-800">1800-SOS-HELP</p>
           <p className="text-sm text-gray-600 mt-1">24/7 Support</p>
         </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <h2 className="text-lg font-bold text-gray-900 mb-4">Recent Alerts Log</h2>
        <div className="text-center py-10 text-gray-400">
          <ShieldAlert className="w-12 h-12 mx-auto mb-3 opacity-20" />
          <p>No recent emergency alerts triggered.</p>
        </div>
      </div>
    </div>
  );
};

export default Emergency;
