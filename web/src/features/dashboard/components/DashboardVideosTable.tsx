import dayjs from 'dayjs';
import { VideoSummary } from '../types';
import { formatNumber, formatPercentage } from '../utils/format';

interface DashboardVideosTableProps {
  videos: VideoSummary[];
  isLoadingMore: boolean;
  hasNextPage: boolean;
  onLoadMore: () => void;
}

export const DashboardVideosTable = ({
  videos,
  isLoadingMore,
  hasNextPage,
  onLoadMore
}: DashboardVideosTableProps) => {
  return (
    <section className="dashboard-panel">
      <header>
        <h3>Vídeos com melhor performance</h3>
      </header>
      <div className="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>Vídeo</th>
              <th>Views</th>
              <th>Watch time</th>
              <th>Inscritos</th>
              <th>CTR</th>
              <th>Publicado em</th>
            </tr>
          </thead>
          <tbody>
            {videos.map((video) => (
              <tr key={video.id}>
                <td>
                  <a href={`/analytics/videos/${video.id}`} className="video-link">
                    {video.title}
                  </a>
                </td>
                <td>{formatNumber(video.views)}</td>
                <td>{formatNumber(video.watchTime)} min</td>
                <td>{formatNumber(video.subscribers)}</td>
                <td>{formatPercentage(video.ctr)}</td>
                <td>{dayjs(video.publishedAt).format('DD/MM/YYYY')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {hasNextPage && (
        <button type="button" onClick={onLoadMore} disabled={isLoadingMore}>
          {isLoadingMore ? 'Carregando...' : 'Carregar mais'}
        </button>
      )}
    </section>
  );
};
