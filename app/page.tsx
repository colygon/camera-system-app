'use client';

import { useState, useMemo } from 'react';

// Type definitions
interface Product {
  name: string;
  price: number;
  type?: string;
  quantity?: number;
}

interface Zone {
  id: string;
  name: string;
  existing: boolean;
  cameraType: 'indoor' | 'outdoor' | '360';
  cableType: 'coax' | 'ethernet';
  needsExtender?: boolean;
  needsElectrical?: boolean;
  needsAP?: boolean;
}

interface Location {
  name: string;
  zones: Zone[];
}

interface BillOfMaterials {
  cameras: Record<string, Product>;
  infrastructure: Record<string, Product>;
  labor: Record<string, Product>;
  total: number;
}

export default function CameraConfigurator() {
  // Product catalog
  const products = {
    cameras: {
      g5Turret: { name: "G5 Turret (Indoor)", price: 129, type: "indoor" },
      g5TurretUltra: { name: "G5 Turret Ultra (Outdoor)", price: 179, type: "outdoor" },
      g6Pro360: { name: "G6 Pro 360", price: 499, type: "360" },
    },
    infrastructure: {
      storage8tb: { name: "8TB HDD Storage Upgrade", price: 200, quantity: 1 },
      poeSwitch24: { name: "24-Port PoE Switch", price: 379, quantity: 1 },
      dreamMachineSE: { name: "Dream Machine SE (Controller Upgrade)", price: 499, quantity: 1 },
      coaxAdapter: { name: "Coax-to-PoE Adapter Pair", price: 80, quantity: 1 },
      ethernetRun: { name: "Cat6 Ethernet Cable Run (per camera)", price: 225, quantity: 1 },
      poeExtender: { name: "PoE Extender", price: 45, quantity: 1 },
      accessPoint: { name: "Access Point (for WiFi coverage)", price: 179, quantity: 1 },
      electricalRun: { name: "Electrical Run (per location)", price: 750, quantity: 1 }
    },
    labor: {
      basicInstall: { name: "Basic Installation (per camera)", price: 150 },
      complexInstall: { name: "Complex Installation (difficult locations)", price: 300 },
      systemSetup: { name: "System Configuration & Setup", price: 500 }
    }
  };

  // Location definitions
  const locations: Record<string, Location> = {
    thirdFloor: {
      name: "3rd Floor",
      zones: [
        { id: "3f-elevator", name: "Elevator Area", existing: true, cameraType: "indoor", cableType: "coax" },
        { id: "3f-hallway1", name: "Main Hallway", existing: false, cameraType: "indoor", cableType: "coax" },
        { id: "3f-hallway2", name: "Secondary Hallway", existing: false, cameraType: "indoor", cableType: "coax" },
        { id: "3f-stairwell", name: "Stairwell Entry", existing: false, cameraType: "indoor", cableType: "coax" }
      ]
    },
    mezzanine: {
      name: "2M Floor (Mezzanine)",
      zones: [
        { id: "2m-entry", name: "Entry Area", existing: false, cameraType: "indoor", cableType: "coax" },
        { id: "2m-common", name: "Common Area", existing: false, cameraType: "indoor", cableType: "coax" },
        { id: "2m-hallway", name: "Hallway", existing: false, cameraType: "indoor", cableType: "ethernet" }
      ]
    },
    lounge: {
      name: "Lounge Area",
      zones: [
        { id: "lounge-360", name: "Main Area (360°)", existing: false, cameraType: "360", cableType: "ethernet" },
        { id: "lounge-entry", name: "Entry Point", existing: false, cameraType: "indoor", cableType: "coax" },
        { id: "lounge-bar", name: "Bar/POS Area", existing: false, cameraType: "indoor", cableType: "coax" },
        { id: "lounge-corner1", name: "Corner Coverage 1", existing: false, cameraType: "indoor", cableType: "ethernet" },
        { id: "lounge-corner2", name: "Corner Coverage 2", existing: false, cameraType: "indoor", cableType: "ethernet" }
      ]
    },
    gym: {
      name: "Gym Facilities",
      zones: [
        { id: "gym-entry", name: "Main Entry", existing: false, cameraType: "indoor", cableType: "ethernet", needsExtender: true },
        { id: "gym-lockers", name: "Locker Room Entrances", existing: false, cameraType: "indoor", cableType: "ethernet", needsExtender: true },
        { id: "gym-equipment", name: "Equipment Area", existing: false, cameraType: "indoor", cableType: "ethernet", needsExtender: true },
        { id: "gym-freeweight", name: "Free Weight Area", existing: false, cameraType: "indoor", cableType: "ethernet", needsExtender: true },
        { id: "gym-emergency", name: "Emergency Exit", existing: false, cameraType: "indoor", cableType: "ethernet", needsExtender: true }
      ]
    },
    pool: {
      name: "Pool Area",
      zones: [
        { id: "pool-corner1", name: "Pool Corner North", existing: false, cameraType: "indoor", cableType: "ethernet", needsElectrical: true, needsAP: true },
        { id: "pool-corner2", name: "Pool Corner South", existing: false, cameraType: "indoor", cableType: "ethernet", needsElectrical: true, needsAP: true },
        { id: "pool-door", name: "Pool Door Entry", existing: false, cameraType: "indoor", cableType: "ethernet", needsElectrical: true }
      ]
    },
    handballCourt: {
      name: "5th Floor Handball Court",
      zones: [
        { id: "handball-court", name: "Court Overview", existing: false, cameraType: "indoor", cableType: "coax" }
      ]
    }
  };

  // State management
  const [selectedCameras, setSelectedCameras] = useState<Record<string, boolean>>({});
  const [infrastructureOptions, setInfrastructureOptions] = useState({
    storage8tb: false,
    poeSwitch24: false,
    dreamMachineSE: false,
    systemSetup: false,
    professionalInstall: false
  });
  const [cableStrategy, setCableStrategy] = useState<'coax' | 'ethernet' | 'hybrid'>('hybrid');
  const [showBOM, setShowBOM] = useState(false);

  // Toggle camera selection
  const toggleCamera = (zoneId: string) => {
    setSelectedCameras(prev => ({
      ...prev,
      [zoneId]: !prev[zoneId]
    }));
  };

  // Toggle location
  const toggleLocation = (locationKey: string) => {
    const locationZones = locations[locationKey].zones;
    const allSelected = locationZones.every(zone => selectedCameras[zone.id]);
    
    const newSelections = { ...selectedCameras };
    locationZones.forEach(zone => {
      if (!zone.existing) {
        newSelections[zone.id] = !allSelected;
      }
    });
    setSelectedCameras(newSelections);
  };

  // Calculate bill of materials
  const billOfMaterials = useMemo<BillOfMaterials>(() => {
    const bom: BillOfMaterials = {
      cameras: {},
      infrastructure: {},
      labor: {},
      total: 0
    };

    let coaxAdapterCount = 0;
    let ethernetRunCount = 0;
    let extenderCount = 0;
    let apCount = 0;
    let electricalCount = 0;
    let basicInstallCount = 0;
    let complexInstallCount = 0;

    // Count cameras and infrastructure needs
    Object.entries(selectedCameras).forEach(([zoneId, isSelected]) => {
      if (!isSelected) return;

      // Find the zone details
      let zoneDetails: Zone | undefined;
      Object.values(locations).forEach(location => {
        const zone = location.zones.find(z => z.id === zoneId);
        if (zone) zoneDetails = zone;
      });

      if (!zoneDetails) return;

      // Add camera
      const cameraKey = zoneDetails.cameraType === "360" ? "g6Pro360" : 
                       zoneDetails.cameraType === "outdoor" ? "g5TurretUltra" : "g5Turret";
      
      if (!bom.cameras[cameraKey]) {
        bom.cameras[cameraKey] = { ...products.cameras[cameraKey], quantity: 0 };
      }
      bom.cameras[cameraKey].quantity!++;

      // Determine cable needs based on strategy and zone requirements
      let useEthernet = false;
      let useCoax = false;

      if (cableStrategy === 'ethernet') {
        useEthernet = true;
      } else if (cableStrategy === 'coax') {
        useCoax = zoneDetails.cableType === 'coax';
        useEthernet = zoneDetails.cableType === 'ethernet';
      } else { // hybrid
        useCoax = zoneDetails.cableType === 'coax';
        useEthernet = zoneDetails.cableType === 'ethernet';
      }

      if (useCoax && !useEthernet) {
        coaxAdapterCount++;
        basicInstallCount++;
      } else if (useEthernet) {
        ethernetRunCount++;
        if (zoneDetails.needsExtender) extenderCount++;
        if (zoneDetails.needsElectrical) {
          electricalCount++;
          complexInstallCount++;
        } else {
          basicInstallCount++;
        }
      }

      // Check for access point needs
      if (zoneDetails.needsAP) {
        apCount = Math.max(apCount, 1);
      }
    });

    // Add infrastructure items
    if (coaxAdapterCount > 0) {
      bom.infrastructure.coaxAdapter = { 
        ...products.infrastructure.coaxAdapter, 
        quantity: coaxAdapterCount 
      };
    }
    if (ethernetRunCount > 0) {
      bom.infrastructure.ethernetRun = { 
        ...products.infrastructure.ethernetRun, 
        quantity: ethernetRunCount 
      };
    }
    if (extenderCount > 0) {
      bom.infrastructure.poeExtender = { 
        ...products.infrastructure.poeExtender, 
        quantity: extenderCount 
      };
    }
    if (apCount > 0) {
      bom.infrastructure.accessPoint = { 
        ...products.infrastructure.accessPoint, 
        quantity: apCount 
      };
    }
    if (electricalCount > 0) {
      bom.infrastructure.electricalRun = { 
        ...products.infrastructure.electricalRun, 
        quantity: electricalCount 
      };
    }

    // Add optional infrastructure
    if (infrastructureOptions.storage8tb) {
      bom.infrastructure.storage8tb = products.infrastructure.storage8tb;
    }
    if (infrastructureOptions.poeSwitch24) {
      bom.infrastructure.poeSwitch24 = products.infrastructure.poeSwitch24;
    }
    if (infrastructureOptions.dreamMachineSE) {
      bom.infrastructure.dreamMachineSE = products.infrastructure.dreamMachineSE;
    }

    // Add labor
    if (infrastructureOptions.professionalInstall) {
      if (basicInstallCount > 0) {
        bom.labor.basicInstall = { 
          ...products.labor.basicInstall, 
          quantity: basicInstallCount 
        };
      }
      if (complexInstallCount > 0) {
        bom.labor.complexInstall = { 
          ...products.labor.complexInstall, 
          quantity: complexInstallCount 
        };
      }
    }
    if (infrastructureOptions.systemSetup) {
      bom.labor.systemSetup = { ...products.labor.systemSetup, quantity: 1 };
    }

    // Calculate totals
    const cameraTotal = Object.values(bom.cameras).reduce((sum, item) => sum + (item.price * (item.quantity || 1)), 0);
    const infrastructureTotal = Object.values(bom.infrastructure).reduce((sum, item) => sum + (item.price * (item.quantity || 1)), 0);
    const laborTotal = Object.values(bom.labor).reduce((sum, item) => sum + (item.price * (item.quantity || 1)), 0);
    bom.total = cameraTotal + infrastructureTotal + laborTotal;

    return bom;
  }, [selectedCameras, infrastructureOptions, cableStrategy]);

  const totalCameras = Object.values(selectedCameras).filter(v => v).length;

  const exportQuote = () => {
    const text = `Camera System Quote\n\n` +
      `Total Cameras: ${totalCameras}\n` +
      `Cable Strategy: ${cableStrategy}\n\n` +
      `CAMERAS:\n${Object.entries(billOfMaterials.cameras).map(([k,v]) => 
        `- ${v.name} x ${v.quantity}: $${v.price * (v.quantity || 1)}`).join('\n')}\n\n` +
      `INFRASTRUCTURE:\n${Object.entries(billOfMaterials.infrastructure).map(([k,v]) => 
        `- ${v.name}${(v.quantity || 1) > 1 ? ' x ' + v.quantity : ''}: $${v.price * (v.quantity || 1)}`).join('\n')}\n\n` +
      `LABOR:\n${Object.entries(billOfMaterials.labor).map(([k,v]) => 
        `- ${v.name}${(v.quantity || 1) > 1 ? ' x ' + v.quantity : ''}: $${v.price * (v.quantity || 1)}`).join('\n')}\n\n` +
      `TOTAL: $${billOfMaterials.total.toLocaleString()}`;
    
    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'camera_system_quote.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <div className="container mx-auto p-6 max-w-7xl">
        {/* Header */}
        <div className="bg-white rounded-xl shadow-lg p-8 mb-6 fade-in">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">Camera System Configurator</h1>
          <p className="text-gray-600">Build your custom Ubiquiti camera system upgrade</p>
          <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-blue-50 p-4 rounded-lg">
              <div className="text-2xl font-bold text-blue-600">{totalCameras}</div>
              <div className="text-sm text-gray-600">Cameras Selected</div>
            </div>
            <div className="bg-green-50 p-4 rounded-lg">
              <div className="text-2xl font-bold text-green-600">
                ${billOfMaterials.total.toLocaleString()}
              </div>
              <div className="text-sm text-gray-600">Total Cost</div>
            </div>
            <div className="bg-purple-50 p-4 rounded-lg">
              <div className="text-2xl font-bold text-purple-600">
                {Math.max(30, Math.floor(330 / Math.max(1, totalCameras)))} days
              </div>
              <div className="text-sm text-gray-600">Est. Retention</div>
            </div>
            <div className="bg-orange-50 p-4 rounded-lg">
              <div className="text-2xl font-bold text-orange-600">
                ${Math.floor(billOfMaterials.total / Math.max(1, totalCameras)) || 0}
              </div>
              <div className="text-sm text-gray-600">Cost per Camera</div>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Left Column - Locations */}
          <div className="lg:col-span-2 space-y-4">
            {/* Cable Strategy */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h2 className="text-xl font-semibold mb-4 text-gray-800">Cable Strategy</h2>
              <div className="grid grid-cols-3 gap-3">
                <button
                  onClick={() => setCableStrategy('coax')}
                  className={`p-3 rounded-lg border-2 transition-all ${
                    cableStrategy === 'coax' 
                      ? "border-blue-500 bg-blue-50 text-blue-700" 
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                >
                  <div className="font-medium">Coax Only</div>
                  <div className="text-xs mt-1">Use existing cables</div>
                </button>
                <button
                  onClick={() => setCableStrategy('hybrid')}
                  className={`p-3 rounded-lg border-2 transition-all ${
                    cableStrategy === 'hybrid' 
                      ? "border-blue-500 bg-blue-50 text-blue-700" 
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                >
                  <div className="font-medium">Hybrid</div>
                  <div className="text-xs mt-1">Mix coax & ethernet</div>
                </button>
                <button
                  onClick={() => setCableStrategy('ethernet')}
                  className={`p-3 rounded-lg border-2 transition-all ${
                    cableStrategy === 'ethernet' 
                      ? "border-blue-500 bg-blue-50 text-blue-700" 
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                >
                  <div className="font-medium">All Ethernet</div>
                  <div className="text-xs mt-1">New cable runs</div>
                </button>
              </div>
            </div>

            {/* Location Selection */}
            {Object.entries(locations).map(([locationKey, location]) => {
              const selectedCount = location.zones.filter(z => selectedCameras[z.id]).length;
              const availableCount = location.zones.filter(z => !z.existing).length;
              
              return (
                <div key={locationKey} className="bg-white rounded-xl shadow-lg p-6">
                  <div className="flex justify-between items-center mb-4">
                    <div>
                      <h3 className="text-xl font-semibold text-gray-800">{location.name}</h3>
                      <p className="text-sm text-gray-500">
                        {selectedCount} of {availableCount} cameras selected
                      </p>
                    </div>
                    <button
                      onClick={() => toggleLocation(locationKey)}
                      className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
                    >
                      {selectedCount === availableCount ? "Deselect All" : "Select All"}
                    </button>
                  </div>
                  
                  <div className="space-y-2">
                    {location.zones.map(zone => (
                      <div 
                        key={zone.id} 
                        className={`flex items-center justify-between p-3 rounded-lg border ${
                          zone.existing 
                            ? "bg-gray-50 border-gray-200 opacity-60" 
                            : selectedCameras[zone.id]
                              ? "bg-blue-50 border-blue-300"
                              : "bg-white border-gray-200 hover:border-gray-300"
                        } transition-all`}
                      >
                        <div className="flex items-center space-x-3">
                          <input
                            type="checkbox"
                            checked={zone.existing || selectedCameras[zone.id]}
                            disabled={zone.existing}
                            onChange={() => !zone.existing && toggleCamera(zone.id)}
                            className="w-5 h-5 text-blue-600 rounded focus:ring-blue-500"
                          />
                          <div>
                            <div className="font-medium text-gray-800">
                              {zone.name}
                              {zone.existing && <span className="ml-2 text-xs text-green-600">(Existing)</span>}
                            </div>
                            <div className="text-xs text-gray-500">
                              {zone.cameraType === "360" ? "360° Camera" : 
                               zone.cameraType === "outdoor" ? "Outdoor Camera" : "Indoor Camera"}
                              {zone.needsExtender && " • Needs PoE Extender"}
                              {zone.needsElectrical && " • Needs Power"}
                              {zone.needsAP && " • Needs WiFi AP"}
                            </div>
                          </div>
                        </div>
                        <div className="text-sm font-medium text-gray-600">
                          ${zone.cameraType === "360" ? 499 : 
                            zone.cameraType === "outdoor" ? 179 : 129}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right Column - Options & Summary */}
          <div className="space-y-4">
            {/* Infrastructure Options */}
            <div className="bg-white rounded-xl shadow-lg p-6 sticky top-6">
              <h3 className="text-xl font-semibold mb-4 text-gray-800">Infrastructure Options</h3>
              <div className="space-y-3">
                <label className="flex items-center justify-between p-3 rounded-lg border border-gray-200 hover:border-gray-300 cursor-pointer">
                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      checked={infrastructureOptions.storage8tb}
                      onChange={(e) => setInfrastructureOptions(prev => ({
                        ...prev,
                        storage8tb: e.target.checked
                      }))}
                      className="w-4 h-4 text-blue-600 rounded mr-3"
                    />
                    <div>
                      <div className="font-medium">8TB Storage</div>
                      <div className="text-xs text-gray-500">Extended retention</div>
                    </div>
                  </div>
                  <span className="text-sm font-medium">$200</span>
                </label>

                <label className="flex items-center justify-between p-3 rounded-lg border border-gray-200 hover:border-gray-300 cursor-pointer">
                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      checked={infrastructureOptions.poeSwitch24}
                      onChange={(e) => setInfrastructureOptions(prev => ({
                        ...prev,
                        poeSwitch24: e.target.checked
                      }))}
                      className="w-4 h-4 text-blue-600 rounded mr-3"
                    />
                    <div>
                      <div className="font-medium">24-Port PoE Switch</div>
                      <div className="text-xs text-gray-500">Additional ports</div>
                    </div>
                  </div>
                  <span className="text-sm font-medium">$379</span>
                </label>

                <label className="flex items-center justify-between p-3 rounded-lg border border-gray-200 hover:border-gray-300 cursor-pointer">
                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      checked={infrastructureOptions.dreamMachineSE}
                      onChange={(e) => setInfrastructureOptions(prev => ({
                        ...prev,
                        dreamMachineSE: e.target.checked
                      }))}
                      className="w-4 h-4 text-blue-600 rounded mr-3"
                    />
                    <div>
                      <div className="font-medium">Controller Upgrade</div>
                      <div className="text-xs text-gray-500">Dream Machine SE</div>
                    </div>
                  </div>
                  <span className="text-sm font-medium">$499</span>
                </label>

                <div className="border-t pt-3 mt-3">
                  <label className="flex items-center justify-between p-3 rounded-lg border border-gray-200 hover:border-gray-300 cursor-pointer">
                    <div className="flex items-center">
                      <input
                        type="checkbox"
                        checked={infrastructureOptions.professionalInstall}
                        onChange={(e) => setInfrastructureOptions(prev => ({
                          ...prev,
                          professionalInstall: e.target.checked
                        }))}
                        className="w-4 h-4 text-blue-600 rounded mr-3"
                      />
                      <div>
                        <div className="font-medium">Professional Install</div>
                        <div className="text-xs text-gray-500">Per camera labor</div>
                      </div>
                    </div>
                    <span className="text-sm font-medium">$150-300/cam</span>
                  </label>

                  <label className="flex items-center justify-between p-3 rounded-lg border border-gray-200 hover:border-gray-300 cursor-pointer">
                    <div className="flex items-center">
                      <input
                        type="checkbox"
                        checked={infrastructureOptions.systemSetup}
                        onChange={(e) => setInfrastructureOptions(prev => ({
                          ...prev,
                          systemSetup: e.target.checked
                        }))}
                        className="w-4 h-4 text-blue-600 rounded mr-3"
                      />
                      <div>
                        <div className="font-medium">System Setup</div>
                        <div className="text-xs text-gray-500">Configuration</div>
                      </div>
                    </div>
                    <span className="text-sm font-medium">$500</span>
                  </label>
                </div>
              </div>

              <button
                onClick={() => setShowBOM(!showBOM)}
                className="w-full mt-6 py-3 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors font-semibold"
              >
                {showBOM ? "Hide" : "Generate"} Bill of Materials
              </button>
            </div>
          </div>
        </div>

        {/* Bill of Materials */}
        {showBOM && (
          <div className="mt-6 bg-white rounded-xl shadow-lg p-8 fade-in">
            <h2 className="text-2xl font-bold mb-6 text-gray-800">Bill of Materials & Quote</h2>
            
            {/* Cameras */}
            {Object.keys(billOfMaterials.cameras).length > 0 && (
              <div className="mb-6">
                <h3 className="text-lg font-semibold mb-3 text-gray-700">Cameras</h3>
                <div className="bg-gray-50 rounded-lg p-4">
                  {Object.entries(billOfMaterials.cameras).map(([key, item]) => (
                    <div key={key} className="flex justify-between py-2 border-b last:border-0">
                      <div>
                        <span className="font-medium">{item.name}</span>
                        <span className="text-gray-500 ml-2">× {item.quantity}</span>
                      </div>
                      <div className="font-medium">
                        ${(item.price * (item.quantity || 1)).toLocaleString()}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Infrastructure */}
            {Object.keys(billOfMaterials.infrastructure).length > 0 && (
              <div className="mb-6">
                <h3 className="text-lg font-semibold mb-3 text-gray-700">Infrastructure</h3>
                <div className="bg-gray-50 rounded-lg p-4">
                  {Object.entries(billOfMaterials.infrastructure).map(([key, item]) => (
                    <div key={key} className="flex justify-between py-2 border-b last:border-0">
                      <div>
                        <span className="font-medium">{item.name}</span>
                        {(item.quantity || 1) > 1 && (
                          <span className="text-gray-500 ml-2">× {item.quantity}</span>
                        )}
                      </div>
                      <div className="font-medium">
                        ${(item.price * (item.quantity || 1)).toLocaleString()}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Labor */}
            {Object.keys(billOfMaterials.labor).length > 0 && (
              <div className="mb-6">
                <h3 className="text-lg font-semibold mb-3 text-gray-700">Labor</h3>
                <div className="bg-gray-50 rounded-lg p-4">
                  {Object.entries(billOfMaterials.labor).map(([key, item]) => (
                    <div key={key} className="flex justify-between py-2 border-b last:border-0">
                      <div>
                        <span className="font-medium">{item.name}</span>
                        {(item.quantity || 1) > 1 && (
                          <span className="text-gray-500 ml-2">× {item.quantity}</span>
                        )}
                      </div>
                      <div className="font-medium">
                        ${(item.price * (item.quantity || 1)).toLocaleString()}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Total */}
            <div className="border-t-2 pt-4">
              <div className="flex justify-between items-center">
                <div className="text-2xl font-bold text-gray-800">Total Project Cost</div>
                <div className="text-3xl font-bold text-green-600">
                  ${billOfMaterials.total.toLocaleString()}
                </div>
              </div>
              <div className="mt-4 grid grid-cols-3 gap-4 text-center">
                <div className="bg-blue-50 p-3 rounded-lg">
                  <div className="text-sm text-gray-600">Cameras</div>
                  <div className="font-semibold text-blue-600">
                    ${Object.values(billOfMaterials.cameras).reduce((sum, item) => sum + (item.price * (item.quantity || 1)), 0).toLocaleString()}
                  </div>
                </div>
                <div className="bg-purple-50 p-3 rounded-lg">
                  <div className="text-sm text-gray-600">Infrastructure</div>
                  <div className="font-semibold text-purple-600">
                    ${Object.values(billOfMaterials.infrastructure).reduce((sum, item) => sum + (item.price * (item.quantity || 1)), 0).toLocaleString()}
                  </div>
                </div>
                <div className="bg-orange-50 p-3 rounded-lg">
                  <div className="text-sm text-gray-600">Labor</div>
                  <div className="font-semibold text-orange-600">
                    ${Object.values(billOfMaterials.labor).reduce((sum, item) => sum + (item.price * (item.quantity || 1)), 0).toLocaleString()}
                  </div>
                </div>
              </div>
            </div>

            {/* Export Button */}
            <div className="mt-6 flex justify-end">
              <button
                onClick={exportQuote}
                className="px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
              >
                Export Quote
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
