import ProductVisual from './ProductVisual';
export default function AmbientImage({ p, eager, priority, decorative, className = '' }) {
  const style = p.image ? { '--ambient': `url("${p.image}")` } : undefined;
  return (
    <div className={`ambient ${className}`.trim()} style={style}>
      <ProductVisual p={p} eager={eager} priority={priority} decorative={decorative} />
    </div>
  );
}