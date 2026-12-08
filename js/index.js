var contacts = JSON.parse(localStorage.getItem("contacts")) || [];
var editingId = "";

var contactForm = document.getElementById("contactForm");
var contactsList = document.getElementById("contactsList");
var searchInput = document.getElementById("searchInput");
var modalTitle = document.getElementById("modalTitle");
var contactModal = new bootstrap.Modal(document.getElementById("contactModal"));

function saveContacts() {
  localStorage.setItem("contacts", JSON.stringify(contacts));
}

function escapeHtml(text) {
  return String(text).replace(/[&<>"']/g, function (ch) {
    if (ch === "&") { return "&amp;"; }
    if (ch === "<") { return "&lt;"; }
    if (ch === ">") { return "&gt;"; }
    if (ch === '"') { return "&quot;"; }
    return "&#39;";
  });
}

function updateStats() {
  var favorites = 0;
  var emergency = 0;

  for (var i = 0; i < contacts.length; i++) {
    if (contacts[i].favorite) { favorites++; }
    if (contacts[i].emergency) { emergency++; }
  }

  document.getElementById("totalCount").textContent = contacts.length;
  document.getElementById("favoriteCount").textContent = favorites;
  document.getElementById("emergencyCount").textContent = emergency;
}

function contactCard(contact) {
  var html = '<div class="contact-card">';

  html += '<h5 class="contact-name">' + escapeHtml(contact.name);

  if (contact.favorite) {
    html += ' <i class="bi bi-star-fill text-warning"></i>';
  }

  if (contact.emergency) {
    html += ' <i class="bi bi-heart-pulse-fill text-danger"></i>';
  }

  html += '</h5>';

  html += '<p class="contact-info"><i class="bi bi-telephone"></i> ' + escapeHtml(contact.phone) + '</p>';

  if (contact.email) {
    html += '<p class="contact-info"><i class="bi bi-envelope"></i> ' + escapeHtml(contact.email) + '</p>';
  }

  if (contact.address) {
    html += '<p class="contact-info"><i class="bi bi-geo-alt"></i> ' + escapeHtml(contact.address) + '</p>';
  }

  if (contact.group) {
    html += '<span class="contact-group">' + escapeHtml(contact.group) + '</span>';
  }

  if (contact.notes) {
    html += '<p class="contact-info mt-2">' + escapeHtml(contact.notes) + '</p>';
  }

  html += '<div class="contact-actions">';
  html += '<a href="tel:' + encodeURIComponent(contact.phone) + '" class="btn btn-outline-success btn-sm"><i class="bi bi-telephone"></i> Call</a>';

  if (contact.email) {
    html += '<a href="mailto:' + encodeURIComponent(contact.email) + '" class="btn btn-outline-primary btn-sm"><i class="bi bi-envelope"></i> Email</a>';
  }

  html += '<button class="btn btn-outline-warning btn-sm" onclick="toggleFavorite(\'' + contact.id + '\')"><i class="bi bi-star"></i> Favorite</button>';
  html += '<button class="btn btn-outline-secondary btn-sm" onclick="editContact(\'' + contact.id + '\')"><i class="bi bi-pencil"></i> Edit</button>';
  html += '<button class="btn btn-outline-danger btn-sm" onclick="deleteContact(\'' + contact.id + '\')"><i class="bi bi-trash"></i> Delete</button>';
  html += '</div>';

  html += '</div>';

  return html;
}

function renderContacts() {
  var searchValue = searchInput.value.toLowerCase();
  var html = "";
  var count = 0;

  for (var i = 0; i < contacts.length; i++) {
    var name = (contacts[i].name || "").toLowerCase();
    var phone = (contacts[i].phone || "").toLowerCase();
    var email = (contacts[i].email || "").toLowerCase();

    if (name.indexOf(searchValue) !== -1 || phone.indexOf(searchValue) !== -1 || email.indexOf(searchValue) !== -1) {
      html += contactCard(contacts[i]);
      count++;
    }
  }

  if (count === 0) {
    contactsList.innerHTML = '<div class="empty-state text-center py-5"><i class="bi bi-person-lines-fill empty-icon"></i><h5>No contacts found</h5><p class="text-muted mb-0">Click Add Contact to get started.</p></div>';
  } else {
    contactsList.innerHTML = html;
  }
}

function renderSideLists() {
  var favHtml = "";
  var emgHtml = "";
  var favCount = 0;
  var emgCount = 0;

  for (var i = 0; i < contacts.length; i++) {
    if (contacts[i].favorite) {
      favHtml += '<div class="side-contact"><i class="bi bi-star-fill text-warning"></i> ' + escapeHtml(contacts[i].name) + '</div>';
      favCount++;
    }

    if (contacts[i].emergency) {
      emgHtml += '<div class="side-contact"><i class="bi bi-heart-pulse-fill text-danger"></i> ' + escapeHtml(contacts[i].name) + '</div>';
      emgCount++;
    }
  }

  if (favCount === 0) {
    favHtml = '<p class="text-muted text-center mb-0">No favorites yet</p>';
  }

  if (emgCount === 0) {
    emgHtml = '<p class="text-muted text-center mb-0">No emergency contacts</p>';
  }

  document.getElementById("favoritesList").innerHTML = favHtml;
  document.getElementById("emergencyList").innerHTML = emgHtml;
}

function renderAll() {
  renderContacts();
  updateStats();
  renderSideLists();
}

function resetForm() {
  contactForm.reset();
  document.getElementById("contactId").value = "";
  editingId = "";
}

document.getElementById("addContactBtn").addEventListener("click", function () {
  resetForm();
  modalTitle.textContent = "Add New Contact";
  contactModal.show();
});

contactForm.addEventListener("submit", function (event) {
  event.preventDefault();

  var name = document.getElementById("name").value.trim();
  var phone = document.getElementById("phone").value.trim();
  var email = document.getElementById("email").value.trim();

  if (name === "") {
    Swal.fire("Missing name", "Please enter the contact name.", "warning");
    return;
  }

  if (phone === "") {
    Swal.fire("Missing phone", "Please enter the phone number.", "warning");
    return;
  }

  if (!/^[0-9+\s()-]{7,20}$/.test(phone)) {
    Swal.fire("Wrong phone", "Please enter a valid phone number.", "error");
    return;
  }

  if (email !== "" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    Swal.fire("Wrong email", "Please enter a valid email address.", "error");
    return;
  }

  var contact = {
    id: editingId === "" ? Date.now().toString() : editingId,
    name: name,
    phone: phone,
    email: email,
    address: document.getElementById("address").value.trim(),
    group: document.getElementById("group").value,
    notes: document.getElementById("notes").value.trim(),
    favorite: document.getElementById("favorite").checked,
    emergency: document.getElementById("emergency").checked
  };

  if (editingId === "") {
    contacts.push(contact);
  } else {
    for (var i = 0; i < contacts.length; i++) {
      if (contacts[i].id === editingId) {
        contacts[i] = contact;
        break;
      }
    }
  }

  saveContacts();
  renderAll();
  contactModal.hide();
  resetForm();

  Swal.fire({ toast: true, position: "top-end", icon: "success", title: "Contact saved", showConfirmButton: false, timer: 1500 });
});

function editContact(id) {
  for (var i = 0; i < contacts.length; i++) {
    if (contacts[i].id === id) {
      editingId = id;
      document.getElementById("contactId").value = id;
      document.getElementById("name").value = contacts[i].name;
      document.getElementById("phone").value = contacts[i].phone;
      document.getElementById("email").value = contacts[i].email;
      document.getElementById("address").value = contacts[i].address;
      document.getElementById("group").value = contacts[i].group;
      document.getElementById("notes").value = contacts[i].notes;
      document.getElementById("favorite").checked = contacts[i].favorite;
      document.getElementById("emergency").checked = contacts[i].emergency;
      modalTitle.textContent = "Edit Contact";
      contactModal.show();
      break;
    }
  }
}

function deleteContact(id) {
  var target = null;

  for (var i = 0; i < contacts.length; i++) {
    if (contacts[i].id === id) {
      target = contacts[i];
      break;
    }
  }

  if (target === null) {
    return;
  }

  Swal.fire({
    title: "Delete this contact?",
    text: target.name,
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: "Delete",
    confirmButtonColor: "#e45d6b",
    cancelButtonText: "Cancel"
  }).then(function (result) {
    if (result.isConfirmed) {
      var remaining = [];

      for (var j = 0; j < contacts.length; j++) {
        if (contacts[j].id !== id) {
          remaining.push(contacts[j]);
        }
      }

      contacts = remaining;
      saveContacts();
      renderAll();

      Swal.fire({ toast: true, position: "top-end", icon: "success", title: "Contact deleted", showConfirmButton: false, timer: 1500 });
    }
  });
}

function toggleFavorite(id) {
  for (var i = 0; i < contacts.length; i++) {
    if (contacts[i].id === id) {
      contacts[i].favorite = !contacts[i].favorite;
      saveContacts();
      renderAll();
      break;
    }
  }
}

searchInput.addEventListener("input", function () {
  renderContacts();
});

renderAll();
