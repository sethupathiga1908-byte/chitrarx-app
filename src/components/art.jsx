export function RoleArt({ role }) {
  return (
    <svg width="64" height="64" viewBox="0 0 64 64" aria-hidden="true" className="shrink-0">
      <circle cx="32" cy="32" r="32" fill="#E0E7FF" />
      <path
        d="M12 58c1-16 11-20 20-20s19 4 20 20a32 32 0 0 1-40 0z"
        fill={role === 'pharmacist' ? '#fff' : role === 'caregiver' ? '#F59E0B' : '#3B82F6'}
      />
      <circle cx="32" cy="24" r="11" fill="#F2C09A" />
      <path d="M21 23c0-16 23-16 22 0-5-1-9-3-11-6-2 3-6 5-11 6z" fill="#1E1B4B" />
      {role === 'patient' && (
        <g>
          <rect x="36" y="38" width="20" height="16" rx="3" fill="#fff" stroke="#1E1B4B" />
          {[41, 46, 51].map(x =>
            [43, 49].map(y => (
              <circle key={`${x}${y}`} cx={x} cy={y} r="1.8" fill="#10B981" />
            ))
          )}
        </g>
      )}
      {role === 'pharmacist' && (
        <g>
          <path d="M27 39l5 9 5-9" fill="#10B981" />
          <rect x="40" y="40" width="14" height="18" rx="3" fill="#B45309" />
          <rect x="42" y="36" width="10" height="5" fill="#1E1B4B" />
          <text x="47" y="52" fontSize="8" textAnchor="middle" fill="#fff">
            Rx
          </text>
        </g>
      )}
      {role === 'caregiver' && (
        <path
          d="M47 56c-14-8-11-18-4-17 2 0 3 1 4 3 1-2 2-3 4-3 7-1 10 9-4 17z"
          fill="#F43F5E"
        />
      )}
    </svg>
  )
}