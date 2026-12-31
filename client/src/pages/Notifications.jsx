import { useCallback } from 'react'
import { Link } from 'react-router-dom'
import Page, { BandTitle } from '../components/Page'
import { Blocks, LoadError } from '../components/Status'
import { shortDay } from '../lib/format'
import { useLoad } from '../lib/useLoad'
import { useAuthStore, useNotificationsStore } from '../store'

export default function NotificationsPage() {
  const userId = useAuthStore((state) => state.user)?._id
  const { notifications, readIds, loaded, refresh, markRead } = useNotificationsStore()
  const load = useCallback(() => refresh(userId), [refresh, userId])
  const { error, retry } = useLoad(load)
  const unread = notifications.filter((n) => !readIds.includes(n.id))

  return (
    <Page title="Notifications" band={<BandTitle title="Notifications" />}>
      <div className="section">
        {!loaded && !error && <Blocks />}
        {error && <LoadError error={error} retry={retry} />}
        {loaded && !notifications.length && <p className="empty">Nothing yet. News about your jobs and bids appears here.</p>}
        {unread.length > 0 && (
          <button type="button" className="btn btn-plain" onClick={() => markRead(unread.map((n) => n.id), userId)}>Mark all as read</button>
        )}
        <ul className="plain-rows notifications">
          {notifications.map((n) => (
            <li key={n.id} className={readIds.includes(n.id) ? '' : 'is-new'}>
              <span className="notification-day">{shortDay(n.at)}</span>
              <span>
                <Link to={`/jobs/${n.jobId}`} onClick={() => markRead([n.id], userId)}>{n.title}</Link>
                {!readIds.includes(n.id) && <span className="new-dot"><span className="visually-hidden"> New</span></span>}
                <br />{n.text}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </Page>
  )
}
