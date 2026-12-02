//Event listeners
let authorLinks = document.querySelectorAll(".authorLink");
for (let authorLink of authorLinks) {
    authorLink.addEventListener("click", getAuthorInfo);
}

function formatDate(dateStr) {
    if (!dateStr) return "—";
    let d = new Date(dateStr);
    return d.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });
}

async function getAuthorInfo(event) {
    event.preventDefault();

    var myModal = new bootstrap.Modal(document.getElementById('authorModal'));
    myModal.show();

    let authorInfo = document.querySelector("#authorInfo");
    authorInfo.innerHTML = `<p class="text-muted">Loading...</p>`;

    let url = `/api/author/${this.id}`;
    let response = await fetch(url);
    let data = await response.json();
    //console.log(data);

    let author = data[0];
    let sex = author.sex === "M" ? "Male" : author.sex === "F" ? "Female" : (author.sex || "—");

    authorInfo.innerHTML = `
    <div class="author-layout">
      <img src="${author.portrait}" alt="Portrait of ${author.firstName} ${author.lastName}" class="author-portrait">
      <div>
        <h2 class="author-name">${author.firstName} ${author.lastName}</h2>
        <dl class="author-facts">
          <dt>Born</dt><dd>${formatDate(author.dob)}</dd>
          <dt>Died</dt><dd>${formatDate(author.dod)}</dd>
          <dt>Sex</dt><dd>${sex}</dd>
          <dt>Profession</dt><dd>${author.profession}</dd>
          <dt>Country</dt><dd>${author.country}</dd>
        </dl>
      </div>
    </div>
    <h3 class="bio-heading">Biography</h3>
    <p class="bio">${author.biography}</p>
  `;
}
