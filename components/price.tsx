const nairaFormatter = new Intl.NumberFormat("en-NG", {
  style: "currency",
  currency: "NGN",
  maximumFractionDigits: 0,
});

export default function Price({
  ngn,
}: {
  ngn: number;
}) {
  return <span>{nairaFormatter.format(ngn)}</span>;
}
