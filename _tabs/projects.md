---
icon: fas fa-code
order: 1
---

{% for project in site.data.projects %}
<div class="card card-body px-4 py-3 mb-4">
  <h2 class="mt-0" id="{{ project.name | slugify }}">{{ project.name }}</h2>
  <p>{{ project.description }}</p>
  <p class="text-muted small">{{ project.tech | join: " · " }}</p>
  <div class="d-flex flex-wrap gap-3">
    <a href="{{ project.repo }}"><i class="fab fa-github fa-fw me-1"></i>GitHub</a>
    {% if project.post %}<a href="{{ project.post | relative_url }}"><i class="fas fa-file-lines fa-fw me-1"></i>Read the post</a>{% endif %}
    {% if project.website %}<a href="{{ project.website }}"><i class="fas fa-globe fa-fw me-1"></i>Website</a>{% endif %}
  </div>
</div>
{% endfor %}
