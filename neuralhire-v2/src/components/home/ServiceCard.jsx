
function ServiceCard({ icon: Icon, skill, index }) {
  return (
    <article className="service-card">

      <div className="service-card-top">

        <div className="service-icon">
          <Icon size={28} strokeWidth={1.6} />
        </div>

        <span className="service-number">
          {String(index + 1).padStart(2, '0')}
        </span>

      </div>

      <h3>{skill.Skill_Name}</h3>

      <p>{skill.Description}</p>

      <div className="service-card-bottom">
        <span>{skill.Category}</span>
      </div>

    </article>
  );
}

export default ServiceCard;
