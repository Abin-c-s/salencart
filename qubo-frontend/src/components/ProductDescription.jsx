import { ShieldCheck } from 'lucide-react';

const specLabels = {
  vehicleType: 'Vehicle Type',
  deviceType: 'Device Type',
  propertyType: 'Property Type',
  brand: 'Brand',
  model: 'Model',
  year: 'Year of Manufacture',
  kmDriven: 'KM Driven',
  fuel: 'Fuel Type',
  transmission: 'Transmission',
  owners: 'No. of Owners',
  storage: 'Storage / RAM',
  warranty: 'Warranty',
  listingType: 'Listing For',
  bhk: 'Bedrooms (BHK)',
  bathrooms: 'Bathrooms',
  area: 'Super Built-up Area (sqft)',
  furnishing: 'Furnishing',
  projectStatus: 'Project Status',
  listedBy: 'Listed By',
  carParking: 'Car Parking',
  facing: 'Facing',
  itemType: 'Category',
  material: 'Material',
  dimensions: 'Size / Dimensions',
  gender: 'For',
  size: 'Size',
  jobRole: 'Role / Field',
  jobType: 'Position Type',
  salaryPeriod: 'Salary Period',
  salary: 'Salary Range',
  experience: 'Experience',
  serviceType: 'Service Type',
  serviceMode: 'Service Mode',
};

export default function ProductDescription({ listing }) {
  if (!listing) return null;

  const specEntries =
    listing.specs && typeof listing.specs === 'object'
      ? Object.entries(listing.specs).filter(([, val]) => String(val || '').trim() !== '')
      : [];

  return (
    <div className='detail-card'>
      {specEntries.length > 0 && (
        <div className='specs-block'>
          <h2 className='detail-section-title'>Key Specifications</h2>
          <div className='specs-grid'>
            {specEntries.map(([key, value]) => (
              <div key={key} className='spec-item'>
                <span className='spec-label'>{specLabels[key] || key}</span>
                <span className='spec-value'>
                  {key === 'kmDriven' && /^\d+$/.test(String(value))
                    ? `${Number(value).toLocaleString('en-IN')} km`
                    : key === 'area' && /^\d+$/.test(String(value))
                      ? `${Number(value).toLocaleString('en-IN')} sq.ft`
                      : String(value)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      <h2 className='detail-section-title'>Product Description</h2>
      <p className='detail-desc-text'>
        {listing.description ||
          `This ${listing.title} is available for immediate sale in ${listing.location}. In ${listing.condition || 'good'} condition. Contact seller for more information and price discussion.`}
      </p>

      <div className='safety-box'>
        <ShieldCheck size={18} className='safety-icon' />
        <span>Always inspect the product and verify details with the seller before making payment.</span>
      </div>
    </div>
  );
}
