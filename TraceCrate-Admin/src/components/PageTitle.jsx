export default function PageTitle({ title }) {
  return (
    <div className="panel heading">
      <h1>{title}</h1>
      <span>
        Workspace　•　<b>{title}</b>
      </span>
    </div>
  );
}
