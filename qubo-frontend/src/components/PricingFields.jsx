
import { conditions, locations } from '@/lib/data';

export default function PricingFields({ form, onChange }) {
  const conditionOptions = conditions.filter((c) => c !== 'All');
  const cityOptions = locations.filter((loc) => loc !== 'All Locations');

  return (
    <section className='form-card'>
      <h2 className='form-card-title'>Price & Condition</h2>

      <div className='form-grid-2'>
        <div className='form-group'>
          <label htmlFor='ad-price' className='form-label'>
            Price (₹) <span>*</span>
          </label>
          <input
            id='ad-price'
            required
            type='number'
            min='1'
            name='price'
            value={form.price}
            onChange={onChange}
            placeholder='Enter amount in ₹'
            className='form-input'
          />
        </div>

        <div className='form-group'>
          <label htmlFor='ad-condition' className='form-label'>
            Condition <span>*</span>
          </label>
          <select
            id='ad-condition'
            required
            name='condition'
            value={form.condition}
            onChange={onChange}
            className='form-select'
          >
            <option value=''>Select Condition</option>
            {conditionOptions.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
      </div>

      <div className='form-group' style={{ marginTop: '14px' }}>
        <label className='negotiable-checkbox-label'>
          <input
            type='checkbox'
            name='isNegotiable'
            checked={form.isNegotiable !== false}
            onChange={(e) =>
              onChange({
                target: { name: 'isNegotiable', value: e.target.checked },
              })
            }
          />
          <span>Price is Negotiable (Buyers can send offers)</span>
        </label>
      </div>

      <div className='form-group' style={{ marginTop: '20px' }}>
        <label htmlFor='ad-state' className='form-label'>
          State <span>*</span>
        </label>
        <input
          id='ad-state'
          required
          name='state'
          value={form.state}
          onChange={onChange}
          placeholder='e.g. Kerala, Karnataka, Maharashtra'
          className='form-input'
        />
      </div>

      <div className='form-group'>
        <label htmlFor='ad-city' className='form-label'>
          City / District <span>*</span>
        </label>
        <input
          id='ad-city'
          required
          name='city'
          list='qubo-city-suggestions'
          value={form.city}
          onChange={onChange}
          placeholder='e.g. Kochi, Bengaluru, Mumbai'
          className='form-input'
        />
        <datalist id='qubo-city-suggestions'>
          {cityOptions.map((city) => (
            <option key={city} value={city} />
          ))}
        </datalist>
      </div>

      <div className='form-group'>
        <label htmlFor='ad-locality' className='form-label'>
          Locality
        </label>
        <input
          id='ad-locality'
          name='locality'
          value={form.locality}
          onChange={onChange}
          placeholder='e.g. Mala'
          className='form-input'
        />
      </div>
    </section>
  );
}
