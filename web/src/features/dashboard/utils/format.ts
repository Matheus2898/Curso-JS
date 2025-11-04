export const formatNumber = (value: number) =>
  new Intl.NumberFormat('pt-BR', { notation: 'compact' }).format(value);

export const formatPercentage = (value: number) =>
  `${value.toFixed(1)}%`;

export const formatDuration = (minutes: number) => {
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = Math.floor(minutes % 60);
  if (hours === 0) {
    return `${remainingMinutes} min`;
  }
  return `${hours}h ${remainingMinutes}min`;
};

export const formatDelta = (delta: number) => {
  const sign = delta > 0 ? '+' : '';
  return `${sign}${delta.toFixed(1)}%`;
};
