const statusMessage = document.querySelector("#repository-status");
const repositoryList = document.querySelector("#repository-list");

function createRepositoryItem(repository) {
  if (
    typeof repository.name !== "string" ||
    typeof repository.url !== "string" ||
    typeof repository.description !== "string" ||
    typeof repository.language !== "string" ||
    typeof repository.starredAt !== "string"
  ) {
    throw new Error("A repository entry is missing required information.");
  }

  const url = new URL(repository.url);
  if (url.protocol !== "https:") {
    throw new Error(`The link for ${repository.name} must use HTTPS.`);
  }

  const item = document.createElement("li");
  item.className = "repository-card";

  const link = document.createElement("a");
  link.className = "repository-link";
  link.href = url.href;
  link.textContent = repository.name;

  const description = document.createElement("p");
  description.className = "repository-description";
  description.textContent = repository.description;

  const metadata = document.createElement("p");
  metadata.className = "repository-meta";

  const language = document.createElement("span");
  language.textContent = repository.language;
  metadata.append(language);

  const starredDate = new Date(repository.starredAt);
  if (!Number.isNaN(starredDate.getTime())) {
    const date = document.createElement("time");
    date.dateTime = repository.starredAt;
    date.textContent = `Starred ${new Intl.DateTimeFormat(undefined, {
      dateStyle: "medium",
      timeZone: "UTC"
    }).format(starredDate)}`;
    metadata.append(date);
  }

  item.append(link, description, metadata);
  return item;
}

fetch("events.json")
  .then((response) => {
    if (!response.ok) {
      throw new Error(`Request failed with status ${response.status}.`);
    }
    return response.json();
  })
  .then((repositories) => {
    if (!Array.isArray(repositories)) {
      throw new Error("The repository data must be a JSON array.");
    }

    const items = repositories.map(createRepositoryItem);
    repositoryList.replaceChildren(...items);
    repositoryList.hidden = false;
    statusMessage.textContent = items.length
      ? `${items.length} starred ${items.length === 1 ? "repository" : "repositories"}.`
      : "No starred repositories yet.";
  })
  .catch((error) => {
    console.error("Could not load starred repositories:", error);
    statusMessage.textContent = `Could not load starred repositories: ${error.message}`;
  });
