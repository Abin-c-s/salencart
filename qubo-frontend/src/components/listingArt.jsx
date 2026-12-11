
export default function ListingArt({ type }) {
  const commonProps = {
    viewBox: '0 0 200 150',
    fill: 'none',
    xmlns: 'http://www.w3.org/2000/svg',
    className: 'listing-art-svg',
  };

  return (
    <div className='listing-art-box'>
      <svg {...commonProps}>
        {['phone', 'mobiles'].includes(type) && (
          <>
            <rect x='70' y='15' width='60' height='120' rx='12' fill='#15112e' stroke='var(--pink)' strokeWidth='2' />
            <rect x='76' y='24' width='48' height='100' rx='6' fill='#241738' />
            <circle cx='100' cy='115' r='4' fill='var(--pink)' />
          </>
        )}

        {['table', 'furniture'].includes(type) && (
          <>
            <rect x='35' y='55' width='130' height='12' rx='3' fill='var(--amber)' />
            <line x1='50' y1='67' x2='42' y2='120' stroke='white' strokeWidth='4' strokeLinecap='round' />
            <line x1='150' y1='67' x2='158' y2='120' stroke='white' strokeWidth='4' strokeLinecap='round' />
          </>
        )}

        {['camera', 'electronics'].includes(type) && (
          <>
            <rect x='40' y='45' width='120' height='70' rx='10' fill='#15112e' stroke='var(--violet)' strokeWidth='2' />
            <rect x='65' y='35' width='35' height='10' rx='2' fill='var(--violet)' />
            <circle cx='100' cy='80' r='25' fill='#0e0a22' stroke='var(--violet)' strokeWidth='3' />
            <circle cx='100' cy='80' r='12' fill='var(--mint)' />
          </>
        )}

        {['cars', 'car'].includes(type) && (
          <>
            <path d='M35 90 L48 58 Q52 48 65 48 H135 Q148 48 153 58 L165 90 Z' fill='#241738' stroke='var(--pink)' strokeWidth='3' />
            <path d='M58 57 H142 L153 83 H47 Z' fill='var(--violet)' opacity='.7' />
            <rect x='30' y='85' width='140' height='25' rx='8' fill='var(--pink)' />
            <circle cx='60' cy='112' r='12' fill='#15112e' stroke='white' strokeWidth='3' />
            <circle cx='140' cy='112' r='12' fill='#15112e' stroke='white' strokeWidth='3' />
          </>
        )}

        {['bikes', 'bike'].includes(type) && (
          <>
            <circle cx='55' cy='100' r='30' stroke='var(--mint)' strokeWidth='4' />
            <circle cx='145' cy='100' r='30' stroke='var(--mint)' strokeWidth='4' />
            <path d='M55 100 L85 55 L115 100 H55 L95 100 L125 55 L145 100' stroke='var(--pink)' strokeWidth='4' strokeLinecap='round' strokeLinejoin='round' />
            <path d='M75 55 H100 M115 55 H135' stroke='var(--amber)' strokeWidth='4' strokeLinecap='round' />
          </>
        )}

        {['properties', 'property'].includes(type) && (
          <>
            <path d='M30 72 L100 20 L170 72' stroke='var(--mint)' strokeWidth='5' strokeLinecap='round' strokeLinejoin='round' />
            <rect x='45' y='70' width='110' height='65' rx='4' fill='#241738' stroke='var(--violet)' strokeWidth='3' />
            <rect x='85' y='95' width='30' height='40' fill='var(--pink)' />
            <rect x='55' y='82' width='20' height='20' fill='var(--mint)' />
            <rect x='125' y='82' width='20' height='20' fill='var(--mint)' />
          </>
        )}

        {['fashion'].includes(type) && (
          <>
            <path d='M75 35 L90 25 H110 L125 35 L155 55 L140 78 L125 68 V130 H75 V68 L60 78 L45 55 Z' fill='#241738' stroke='var(--pink)' strokeWidth='3' strokeLinejoin='round' />
          </>
        )}

        {['pets', 'pet'].includes(type) && (
          <>
            <circle cx='100' cy='78' r='30' fill='#241738' stroke='var(--amber)' strokeWidth='3' />
            <circle cx='65' cy='48' r='17' fill='#241738' stroke='var(--amber)' strokeWidth='3' />
            <circle cx='135' cy='48' r='17' fill='#241738' stroke='var(--amber)' strokeWidth='3' />
            <circle cx='90' cy='73' r='4' fill='var(--mint)' />
            <circle cx='110' cy='73' r='4' fill='var(--mint)' />
            <ellipse cx='100' cy='91' rx='12' ry='8' fill='var(--pink)' />
          </>
        )}

        {['jobs', 'services', 'commercial', 'sports'].includes(type) && (
          <>
            <rect x='40' y='45' width='120' height='85' rx='8' fill='#241738' stroke='var(--mint)' strokeWidth='3' />
            <rect x='75' y='30' width='50' height='18' rx='5' stroke='var(--mint)' strokeWidth='3' />
            <path d='M40 75 H160' stroke='var(--mint)' strokeWidth='3' />
            <path d='M90 85 H110 V95 H90 Z' fill='var(--pink)' />
          </>
        )}

        {![
          'phone', 'mobiles', 'table', 'furniture', 'camera', 'electronics',
          'cars', 'car', 'bikes', 'bike', 'properties', 'property',
          'fashion', 'pets', 'pet', 'jobs', 'services', 'commercial', 'sports',
        ].includes(type) && (
          <>
            <path d='M75 35 C75 30 125 30 125 35 L120 75 H80 Z' fill='#241738' stroke='var(--mint)' strokeWidth='2' />
            <rect x='68' y='75' width='64' height='12' rx='4' fill='var(--mint)' />
            <line x1='100' y1='87' x2='100' y2='115' stroke='white' strokeWidth='4' />
            <line x1='75' y1='120' x2='125' y2='120' stroke='white' strokeWidth='3' strokeLinecap='round' />
          </>
        )}
      </svg>
    </div>
  );
}
