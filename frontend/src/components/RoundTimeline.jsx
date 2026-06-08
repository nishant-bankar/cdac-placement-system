export default function RoundTimeline({ roundStatuses, currentRound }) {
  const statusStyle = {
    Cleared:  'bg-green-500 text-white',
    Rejected: 'bg-red-500 text-white',
    Pending:  'bg-gray-200 text-gray-600',
  }
  const lineStyle = {
    Cleared:  'bg-green-400',
    Rejected: 'bg-red-400',
    Pending:  'bg-gray-200',
  }

  return (
    <div className="flex items-start gap-0">
      {roundStatuses.map((r, i) => (
        <div key={r._id || i} className="flex items-center">
          <div className="flex flex-col items-center">
            <div className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold border-2 ${
              r.status === 'Cleared'  ? 'bg-green-500 border-green-500 text-white' :
              r.status === 'Rejected' ? 'bg-red-500 border-red-500 text-white' :
              r.roundNumber === currentRound ? 'bg-blue-500 border-blue-500 text-white' :
              'bg-white border-gray-300 text-gray-400'}`}>
              {r.status === 'Cleared' ? '✓' : r.status === 'Rejected' ? '✗' : r.roundNumber}
            </div>
            <span className="text-xs text-gray-500 mt-1 text-center w-16 leading-tight">{r.roundName}</span>
          </div>
          {i < roundStatuses.length - 1 && (
            <div className={`h-0.5 w-8 -mt-5 ${
              r.status === 'Cleared' ? 'bg-green-400' : 'bg-gray-200'}`} />
          )}
        </div>
      ))}
    </div>
  )
}