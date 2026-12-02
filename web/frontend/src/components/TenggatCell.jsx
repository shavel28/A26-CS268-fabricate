import { DeadlineBadge } from './Badges'
import { getDeadlineFlag } from '../lib/deadline'
import { formatTanggal } from '../lib/format'

export default function TenggatCell({ order, today }) {
    const flag = getDeadlineFlag(order.deadline, order.status, today)
    const done = order.status === 'selesai'
    return (
    <div className="flex flex-col items-start gap-1">
        <span className={flag === 'terlambat' ? 'font-semibold text-late-text' : done ? 'text-primary/60' : ''}>
            {formatTanggal(order.deadline)}
        </span>
    <DeadlineBadge flag={flag} />
    </div>
    )
}