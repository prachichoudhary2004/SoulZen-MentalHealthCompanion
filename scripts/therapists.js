document.addEventListener('DOMContentLoaded', () => {
  const token = localStorage.getItem('token');
  const list = document.getElementById('results');
  const loading = document.getElementById('loading');
  let allTherapists = [];
  let map;
  let markersLayer;

  // Initialize Map
  function initMap() {
    map = L.map('map').setView([20.5937, 78.9629], 5); // Default to India
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { 
      maxZoom: 19, 
      attribution: '&copy; OpenStreetMap' 
    }).addTo(map);
    markersLayer = L.layerGroup().addTo(map);
  }

  initMap();

  async function fetchTherapists() {
    showLoading(true);
    try {
      const res = await fetch('http://localhost:4000/api/therapists');
      const data = await res.json();
      if (data.success) {
        allTherapists = data.data;
        // Transform backend _id to id for existing logic
        allTherapists = allTherapists.map(t => ({ ...t, id: t._id }));
        render(allTherapists);
        updateMapMarkers(allTherapists);
      }
    } catch (err) {
      console.error('Error fetching therapists:', err);
      list.innerHTML = '<p class="text-danger text-center">Failed to load therapists. Is backend running?</p>';
    } finally {
      showLoading(false);
    }
  }

  fetchTherapists();

  function updateMapMarkers(therapists) {
    if (!markersLayer) return;
    markersLayer.clearLayers();
    
    if (therapists.length === 0) return;

    let bounds = [];
    therapists.forEach(t => {
      if (t.coordinates && t.coordinates.length === 2) {
        const [lat, lng] = t.coordinates;
        const marker = L.marker([lat, lng]);
        
        const popupContent = `
          <div style="text-align: center; min-width: 150px;">
            <img src="${t.img}" style="width: 50px; height: 50px; border-radius: 50%; margin-bottom: 5px; object-fit: cover;">
            <h6 style="margin: 0;">${t.name}</h6>
            <p style="margin: 0; font-size: 12px; color: #666;">${t.professionalType}</p>
            <p style="margin: 0; font-size: 12px; color: #666;">₹${t.price}/session</p>
            <button class="btn btn-sm btn-primary mt-2" style="font-size: 12px;" onclick="showTherapistProfile('${t.id}')">View Profile</button>
          </div>
        `;
        
        marker.bindPopup(popupContent);
        markersLayer.addLayer(marker);
        bounds.push([lat, lng]);
      }
    });

    if (bounds.length > 0) {
      map.fitBounds(bounds, { padding: [50, 50], maxZoom: 12 });
    }
  }

  async function centerOnCity(city) {
    if (!city) return;
    try {
      const res = await fetch('https://nominatim.openstreetmap.org/search?format=json&q=' + encodeURIComponent(city + ', India'));
      const data = await res.json();
      if (data && data[0]) {
        const lat = parseFloat(data[0].lat);
        const lon = parseFloat(data[0].lon);
        map.setView([lat, lon], 10);
      }
    } catch (e) {
      console.error(e);
    }
  }

  function render(items) {
    list.innerHTML = '';
    if (!items.length) {
      const empty = document.createElement('div');
      empty.className = 'list-group-item therapist-card';
      empty.innerHTML = `
        <div class="text-center py-4" style="width: 100%;">
          <i class="fas fa-search" style="font-size: 3rem; color: #ddd; margin-bottom: 15px;"></i>
          <h5 style="color: #666;">No therapists found</h5>
          <p style="color: #999;">Try adjusting your filters or search criteria</p>
        </div>
      `;
      list.appendChild(empty);
      updateStats(items);
      return;
    }
    
    items.forEach(t => {
      const card = document.createElement('div');
      card.className = 'list-group-item therapist-card';
      
      const availabilityClass = t.availability === 'available' ? 'available' : 
                              t.availability === 'busy' ? 'busy' : 'offline';
      const availabilityText = t.availability === 'available' ? 'Available Now' : 
                             t.availability === 'busy' ? 'Busy' : 'Offline';
      
      const stars = '★'.repeat(Math.floor(t.rating || 0)) + '☆'.repeat(5 - Math.floor(t.rating || 0));
      
      card.innerHTML = `
        <div class="d-flex flex-column flex-md-row w-100 align-items-start position-relative">
          <div class="position-relative mb-3 mb-md-0" style="margin-right: 20px;">
            <img class="thumb" src="${t.img || 'https://via.placeholder./96'}" alt="${t.name}" style="width: 100px; height: 100px; border-radius: 50%; object-fit: cover; border: 3px solid #fff; box-shadow: 0 4px 10px rgba(0,0,0,0.1);">
          </div>
          
          <div class="therapist-info flex-grow-1 w-100">
            <div class="d-flex justify-content-between align-items-start w-100 mb-1 flex-wrap">
              <h5 style="margin: 0; color: #2c3e50; font-weight: 700; font-size: 1.25rem;">${t.name}</h5>
              <div class="availability-badge ${availabilityClass}" style="margin: 0; white-space: nowrap;">${availabilityText}</div>
            </div>
            
            <div class="rating mb-2" style="font-size: 0.95rem; color: #ffc107;">${stars} <span style="color: #888; font-size: 0.85rem;">(${t.reviews || 0} reviews)</span></div>
            
            <p class="mb-1 text-muted" style="font-size: 0.9rem;">
              <i class="fas fa-map-marker-alt" style="width: 16px; text-align: center; color: #e91e63; margin-right: 4px;"></i>${t.city} &nbsp;•&nbsp; 
              <i class="fas fa-briefcase-medical" style="width: 16px; text-align: center; color: #2196f3; margin-right: 4px;"></i><span style="text-transform: capitalize;">${(t.professionalType||'').replace('-', ' ')}</span> &nbsp;•&nbsp; 
              ${t.experience} yrs exp
            </p>
            
            <p class="mb-2 text-muted" style="font-size: 0.9rem;">
              <i class="fas fa-wallet" style="width: 16px; text-align: center; color: #4caf50; margin-right: 4px;"></i>₹${t.price}/session &nbsp;•&nbsp; 
              <i class="fas fa-globe" style="width: 16px; text-align: center; color: #ff9800; margin-right: 4px;"></i><span style="text-transform: capitalize;">${(t.languages||[]).join(', ')}</span>
            </p>
            
            <div class="specialties mb-3" style="display: flex; flex-wrap: wrap; gap: 6px;">
              ${(t.problemCategories||[]).slice(0,3).map(cat => `<span class="specialty-tag" style="background: rgba(33,150,243,0.1); color: #2196f3; padding: 4px 10px; border-radius: 12px; font-size: 0.75rem; font-weight: 600; text-transform: capitalize;">${cat.replace('-', ' ')}</span>`).join('')}
              ${(t.problemCategories||[]).length > 3 ? `<span class="specialty-tag" style="background: rgba(0,0,0,0.05); color: #666; padding: 4px 10px; border-radius: 12px; font-size: 0.75rem; font-weight: 600;">+${(t.problemCategories||[]).length - 3} more</span>` : ''}
            </div>
            
            <div class="d-flex flex-wrap align-items-center justify-content-between mt-3 pt-3" style="border-top: 1px solid #f0f0f0;">
              <div style="color: #4caf50; font-weight: 600; font-size: 0.85rem; margin-bottom: 10px;">
                <i class="fas fa-clock" style="margin-right: 4px;"></i>Next: ${t.nextAvailable || 'Contact for info'}
              </div>
              <div class="contact-buttons" style="display: flex; gap: 8px; margin-top: 0; align-items: center;">
                <button class="btn btn-sm btn-outline-primary rounded-pill px-3" style="font-weight: 600; transition: all 0.2s;" onclick="showTherapistProfile('${t.id}')">Profile</button>
                <button class="btn btn-sm btn-outline-info rounded-pill px-3" style="font-weight: 600; transition: all 0.2s;" onclick="contactTherapist('${t.id}')">Contact</button>
                <button class="btn btn-sm btn-success rounded-pill px-4" style="background: linear-gradient(135deg, #4caf50 0%, #2196f3 100%); border: none; font-weight: 600; box-shadow: 0 4px 10px rgba(76,175,80,0.2); transition: all 0.2s;" onclick="bookAppointment('${t.id}')">Book</button>
              </div>
            </div>
          </div>
        </div>
      `;
      list.appendChild(card);
    });
    
    updateStats(items);
  }

  function updateStats(items) {
    const totalTherapists = document.getElementById('total-therapists');
    const availableNow = document.getElementById('available-now');
    const avgRating = document.getElementById('avg-rating');
    const cities = document.getElementById('cities');
    
    if(totalTherapists) totalTherapists.textContent = items.length;
    if(availableNow) availableNow.textContent = items.filter(t => t.availability === 'available').length;
    
    if(avgRating) {
      const avg = items.length ? items.reduce((sum, t) => sum + (t.rating || 0), 0) / items.length : 0;
      avgRating.textContent = avg.toFixed(1);
    }
    
    if(cities) {
      const uniqueCities = new Set(items.map(t => t.city.split(',')[0]));
      cities.textContent = uniqueCities.size;
    }
  }

  function performSearch() {
    showLoading(true);
    
    setTimeout(() => {
      const location = document.getElementById('location').value.trim().toLowerCase();
      const problemCategory = document.getElementById('problem-category').value;
      const specialty = document.getElementById('specialty').value;
      const availability = document.getElementById('availability').value;
      const experience = document.getElementById('experience').value;
      const priceRange = document.getElementById('price-range').value;
      const language = document.getElementById('language').value;
      const therapyType = document.getElementById('therapy-type').value;
      const gender = document.getElementById('gender').value;
      const rating = document.getElementById('rating').value;
      
      let filtered = allTherapists.filter(t => {
        if (location && !t.city.toLowerCase().includes(location)) return false;
        if (problemCategory && !(t.problemCategories||[]).includes(problemCategory)) return false;
        if (specialty && t.professionalType !== specialty) return false;
        if (availability) {
          if (availability === 'available' && t.availability !== 'available') return false;
          if (availability === 'today' && !(t.nextAvailable||'').includes('Today')) return false;
          if (availability === 'week' && (t.nextAvailable||'').includes('Monday')) return false;
        }
        if (experience) {
          if (experience === '1-3' && !['1-3'].includes(t.experience)) return false;
          if (experience === '3-5' && !['3-5', '5-10', '10+'].includes(t.experience)) return false;
          if (experience === '5-10' && !['5-10', '10+'].includes(t.experience)) return false;
          if (experience === '10+' && t.experience !== '10+') return false;
        }
        if (priceRange) {
          const [min, max] = priceRange.split('-').map(p => p.replace('+', ''));
          if (max && t.price > parseInt(max)) return false;
          if (min && t.price < parseInt(min)) return false;
        }
        if (language && !(t.languages||[]).includes(language)) return false;
        if (therapyType && !(t.therapyTypes||[]).includes(therapyType)) return false;
        if (gender && t.gender !== gender) return false;
        if (rating && (t.rating||0) < parseFloat(rating)) return false;
        return true;
      });
      
      render(filtered);
      updateMapMarkers(filtered);
      
      if (location) {
        centerOnCity(location);
      }
      
      showLoading(false);
    }, 400);
  }
  
  function showLoading(show) {
    loading.style.display = show ? 'block' : 'none';
    list.style.display = show ? 'none' : 'block';
  }
  
  const searchForm = document.getElementById('search-form');
  if (searchForm) {
    searchForm.addEventListener('submit', function (e) {
      e.preventDefault();
      performSearch();
    });
    
    document.querySelectorAll('#search-form input, #search-form select').forEach(input => {
      input.addEventListener('change', performSearch);
      input.addEventListener('input', debounce(performSearch, 500));
    });
    
    document.getElementById('reset-filters').addEventListener('click', function() {
      searchForm.reset();
      render(allTherapists);
      updateMapMarkers(allTherapists);
    });
  }

  function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
      const later = () => { clearTimeout(timeout); func(...args); };
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
    };
  }

  // Global functions for inline HTML clicks
  window.showTherapistProfile = function(therapistId) {
    const therapist = allTherapists.find(t => t.id === therapistId);
    if (!therapist) return;
    
    const modal = document.createElement('div');
    modal.className = 'modal fade';
    modal.innerHTML = `
      <div class="modal-dialog modal-lg modal-dialog-centered">
        <div class="modal-content" style="border-radius: 20px; border: none; box-shadow: 0 20px 50px rgba(0,0,0,0.15); overflow: hidden;">
          <div class="modal-header" style="background: linear-gradient(135deg, #ffe6f2 0%, #e6f3ff 100%); border: none; padding: 20px 30px;">
            <h5 class="modal-title" style="font-weight: 700; color: #2c3e50;"><i class="fas fa-user-md" style="color: #e91e63; margin-right: 10px;"></i>Therapist Profile</h5>
            <button type="button" class="close" data-dismiss="modal" style="opacity: 0.8; font-size: 1.5rem;">&times;</button>
          </div>
          <div class="modal-body" style="padding: 30px;">
            <div class="row">
              <div class="col-md-4 text-center">
                <img src="${therapist.img}" class="img-fluid rounded-circle mb-3" style="width: 160px; height: 160px; object-fit: cover; border: 4px solid white; box-shadow: 0 10px 20px rgba(0,0,0,0.1);">
                <br>
                <div class="availability-badge ${therapist.availability === 'available' ? 'available' : therapist.availability === 'busy' ? 'busy' : 'offline'}" style="display: inline-block; padding: 6px 15px; border-radius: 20px; font-weight: 600; font-size: 0.85rem; margin-bottom: 15px;">
                  ${therapist.availability === 'available' ? 'Available Now' : therapist.availability === 'busy' ? 'Busy' : 'Offline'}
                </div>
                <div style="background: #f8f9fa; padding: 15px; border-radius: 15px; margin-top: 10px; border: 1px solid #eee;">
                  <p style="margin-bottom: 5px; font-size: 0.9rem; color: #666;"><strong>Price:</strong> <span style="color: #2c3e50; font-size: 1.1rem; font-weight: 700;">₹${therapist.price}</span>/session</p>
                  <p style="margin-bottom: 0; font-size: 0.9rem; color: #666;"><strong>Experience:</strong> <span style="color: #2c3e50; font-weight: 600;">${therapist.experience} years</span></p>
                </div>
              </div>
              <div class="col-md-8">
                <h3 style="font-weight: 800; color: #2c3e50; margin-bottom: 5px;">${therapist.name}</h3>
                <p style="color: #e91e63; font-weight: 600; font-size: 1.1rem; margin-bottom: 10px; text-transform: capitalize;">${(therapist.professionalType||'').replace('-', ' ')}</p>
                
                <div class="rating mb-3" style="font-size: 1.2rem; color: #ffc107;">${'★'.repeat(Math.floor(therapist.rating || 0))}${'☆'.repeat(5 - Math.floor(therapist.rating || 0))} <span style="color: #888; font-size: 0.9rem; margin-left: 8px;">(${therapist.reviews} reviews)</span></div>
                
                <h6 style="font-weight: 700; color: #2c3e50; margin-top: 20px; border-bottom: 2px solid #f0f0f0; padding-bottom: 8px;">About Me</h6>
                <p style="color: #555; line-height: 1.6; font-size: 0.95rem;">${therapist.bio}</p>
                
                <div class="row mt-4">
                  <div class="col-sm-6 mb-3">
                    <h6 style="font-weight: 700; color: #2c3e50; margin-bottom: 10px;"><i class="fas fa-graduation-cap" style="color: #2196f3; margin-right: 8px;"></i>Education</h6>
                    <p style="color: #555; font-size: 0.9rem; margin-bottom: 0;">${therapist.education}</p>
                  </div>
                  <div class="col-sm-6 mb-3">
                    <h6 style="font-weight: 700; color: #2c3e50; margin-bottom: 10px;"><i class="fas fa-certificate" style="color: #9c27b0; margin-right: 8px;"></i>Certifications</h6>
                    <ul style="padding-left: 15px; color: #555; font-size: 0.9rem; margin-bottom: 0;">
                      ${(therapist.certifications||[]).map(c => `<li style="margin-bottom: 3px;">${c}</li>`).join('')}
                    </ul>
                  </div>
                </div>

                <div class="row mt-2">
                  <div class="col-sm-6 mb-3">
                    <h6 style="font-weight: 700; color: #2c3e50; margin-bottom: 10px;"><i class="fas fa-language" style="color: #4caf50; margin-right: 8px;"></i>Languages</h6>
                    <p style="color: #555; font-size: 0.9rem; margin-bottom: 0; text-transform: capitalize;">${(therapist.languages||[]).join(', ')}</p>
                  </div>
                  <div class="col-sm-6 mb-3">
                    <h6 style="font-weight: 700; color: #2c3e50; margin-bottom: 10px;"><i class="fas fa-couch" style="color: #ff9800; margin-right: 8px;"></i>Therapy Types</h6>
                    <div style="display: flex; flex-wrap: wrap; gap: 6px;">
                      ${(therapist.therapyTypes||[]).map(t => `<span style="background: rgba(255,152,0,0.1); color: #ff9800; padding: 4px 12px; border-radius: 12px; font-size: 0.8rem; font-weight: 600; text-transform: capitalize;">${t}</span>`).join('')}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div class="modal-footer" style="background: #f8f9fa; border-top: 1px solid #eee; padding: 20px 30px;">
            <button type="button" class="btn btn-outline-secondary" data-dismiss="modal" style="border-radius: 25px; padding: 8px 25px; font-weight: 600;">Close</button>
            <button type="button" class="btn btn-primary" onclick="bookAppointment('${therapist.id}')" style="background: linear-gradient(135deg, #e91e63 0%, #9c27b0 100%); border: none; border-radius: 25px; padding: 8px 30px; font-weight: 600; box-shadow: 0 5px 15px rgba(233,30,99,0.3);">
              <i class="fas fa-calendar-check" style="margin-right: 8px;"></i>Book Appointment
            </button>
          </div>
        </div>
      </div>
    `;
    
    document.body.appendChild(modal);
    $(modal).modal('show');
    $(modal).on('hidden.bs.modal', function() {
      document.body.removeChild(modal);
    });
  };
  
  window.contactTherapist = function(therapistId) {
    const therapist = allTherapists.find(t => t.id === therapistId);
    if (!therapist) return;
    
    const modal = document.createElement('div');
    modal.className = 'modal fade';
    modal.innerHTML = `
      <div class="modal-dialog">
        <div class="modal-content" style="border-radius: 20px;">
          <div class="modal-header">
            <h5 class="modal-title">Contact ${therapist.name}</h5>
            <button type="button" class="close" data-dismiss="modal">&times;</button>
          </div>
          <div class="modal-body">
            <div class="text-center mb-4">
              <img src="${therapist.img}" class="img-fluid rounded-circle mb-3" style="width: 100px; height: 100px; object-fit: cover;">
              <h5>${therapist.name}</h5>
            </div>
            
            <div class="contact-options">
              <div class="mb-3">
                <h6><i class="fas fa-phone text-primary"></i> Phone</h6>
                <p>${therapist.contact}</p>
              </div>
              
              <div class="mb-3">
                <h6><i class="fas fa-envelope text-primary"></i> Email</h6>
                <p>${therapist.email}</p>
              </div>
            </div>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" data-dismiss="modal">Close</button>
            <button type="button" class="btn btn-primary" onclick="bookAppointment('${therapist.id}')">Book Appointment</button>
          </div>
        </div>
      </div>
    `;
    
    document.body.appendChild(modal);
    $(modal).modal('show');
    $(modal).on('hidden.bs.modal', function() {
      document.body.removeChild(modal);
    });
  };
  
  window.bookAppointment = function(therapistId) {
    const therapist = allTherapists.find(t => t.id === therapistId);
    if (!therapist) return;

    if (!token) {
      alert("Please login first to book an appointment.");
      window.location.href = './Login.html';
      return;
    }
    
    $('.modal').modal('hide'); // hide any open modals

    const modal = document.createElement('div');
    modal.className = 'modal fade';
    modal.id = 'bookingModal';
    modal.innerHTML = `
      <div class="modal-dialog modal-lg modal-dialog-centered">
        <div class="modal-content" style="border-radius: 20px; border: none; box-shadow: 0 20px 50px rgba(0,0,0,0.2); overflow: hidden;">
          <div class="modal-header" style="background: linear-gradient(135deg, #e6ffe6 0%, #e6f3ff 100%); border: none; padding: 20px 30px;">
            <h5 class="modal-title" style="font-weight: 700; color: #2c3e50;"><i class="fas fa-calendar-alt" style="color: #4caf50; margin-right: 10px;"></i>Book Appointment</h5>
            <button type="button" class="close" data-dismiss="modal" style="opacity: 0.8; font-size: 1.5rem;">&times;</button>
          </div>
          <div class="modal-body" style="padding: 30px;">
            <div class="d-flex align-items-center mb-4 pb-3" style="border-bottom: 1px solid #eee;">
              <img src="${therapist.img}" style="width: 60px; height: 60px; border-radius: 50%; object-fit: cover; border: 2px solid #4caf50; margin-right: 15px;">
              <div>
                <h5 style="margin: 0; font-weight: 700; color: #2c3e50;">${therapist.name}</h5>
                <p style="margin: 0; color: #666; font-size: 0.9rem; text-transform: capitalize;">${(therapist.professionalType||'').replace('-', ' ')} • ₹${therapist.price}/session</p>
              </div>
            </div>
          
            <div class="booking-calendar p-4" style="background: #f8f9fa; border-radius: 15px; border: 1px solid #eee;">
              <div class="row">
                <div class="col-md-6 mb-3">
                  <h6 style="font-weight: 600; color: #2c3e50;"><i class="fas fa-calendar-day" style="color: #2196f3; margin-right: 8px;"></i>Select Date</h6>
                  <input type="date" id="booking-date" class="form-control" min="${new Date().toISOString().split('T')[0]}" style="border-radius: 10px; padding: 10px; border: 1px solid #ccc;">
                </div>
                <div class="col-md-6 mb-3">
                  <h6 style="font-weight: 600; color: #2c3e50;"><i class="fas fa-video" style="color: #9c27b0; margin-right: 8px;"></i>Appointment Type</h6>
                  <select id="appointment-type" class="form-control" style="border-radius: 10px; padding: 10px; border: 1px solid #ccc;">
                    <option value="individual">Individual Session</option>
                    ${(therapist.therapyTypes||[]).includes('couple') ? '<option value="couple">Couple Session</option>' : ''}
                    ${therapist.videoCall ? '<option value="video">Video Call</option>' : ''}
                  </select>
                </div>
              </div>
              
              <h6 class="mt-2" style="font-weight: 600; color: #2c3e50;"><i class="fas fa-clock" style="color: #ff9800; margin-right: 8px;"></i>Select Time</h6>
              <div class="time-slots d-flex flex-wrap" style="gap: 12px; margin-top: 10px;">
                <div class="time-slot" data-time="9:00 AM">9:00 AM</div>
                <div class="time-slot" data-time="10:00 AM">10:00 AM</div>
                <div class="time-slot" data-time="11:00 AM">11:00 AM</div>
                <div class="time-slot" data-time="2:00 PM">2:00 PM</div>
                <div class="time-slot" data-time="3:00 PM">3:00 PM</div>
                <div class="time-slot" data-time="4:00 PM">4:00 PM</div>
                <div class="time-slot" data-time="5:00 PM">5:00 PM</div>
              </div>
              
              <h6 class="mt-4" style="font-weight: 600; color: #2c3e50;"><i class="fas fa-comment-medical" style="color: #e91e63; margin-right: 8px;"></i>Additional Notes (Optional)</h6>
              <textarea id="booking-notes" class="form-control" rows="2" placeholder="Share any specific concerns or topics you'd like to discuss..." style="border-radius: 10px; padding: 10px; border: 1px solid #ccc;"></textarea>
            </div>
            
            <div id="booking-error" class="alert alert-danger mt-3" style="display: none; border-radius: 10px;"></div>
          </div>
          <div class="modal-footer" style="background: #fff; border-top: 1px solid #eee; padding: 20px 30px;">
            <button type="button" class="btn btn-outline-secondary" data-dismiss="modal" style="border-radius: 25px; padding: 8px 25px; font-weight: 600;">Cancel</button>
            <button type="button" class="btn btn-primary" id="confirmBookingBtn" style="background: linear-gradient(135deg, #4caf50 0%, #2196f3 100%); border: none; border-radius: 25px; padding: 8px 30px; font-weight: 600; box-shadow: 0 5px 15px rgba(76,175,80,0.3);">
              <i class="fas fa-check" style="margin-right: 8px;"></i>Confirm Booking
            </button>
          </div>
        </div>
      </div>
    `;
    
    document.body.appendChild(modal);
    $('#bookingModal').modal('show');
    
    let selectedTime = null;

    $('#bookingModal .time-slot').css({
      'padding': '8px 15px', 'border': '1px solid #ddd', 'border-radius': '20px', 'cursor': 'pointer'
    }).click(function() {
      $('#bookingModal .time-slot').css({'background': 'white', 'color': 'black', 'border-color': '#ddd'});
      $(this).css({'background': '#e91e63', 'color': 'white', 'border-color': '#e91e63'});
      selectedTime = $(this).data('time');
    });
    
    document.getElementById('confirmBookingBtn').addEventListener('click', async function() {
      const date = document.getElementById('booking-date').value;
      const type = document.getElementById('appointment-type').value;
      const notes = document.getElementById('booking-notes').value;
      const errDiv = document.getElementById('booking-error');
      
      if (!date || !selectedTime) {
        errDiv.textContent = 'Please select a date and time.';
        errDiv.style.display = 'block';
        return;
      }
      
      this.disabled = true;
      this.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Confirming...';
      errDiv.style.display = 'none';

      try {
        const response = await fetch('http://localhost:4000/api/therapists/book', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({
            therapistId: therapist.id,
            date,
            time: selectedTime,
            type,
            notes
          })
        });

        const data = await response.json();
        
        if (data.success) {
          $('#bookingModal').modal('hide');
          
          // Show Success Modal
          const successModal = document.createElement('div');
          successModal.className = 'modal fade';
          successModal.innerHTML = `
            <div class="modal-dialog modal-sm modal-dialog-centered">
              <div class="modal-content text-center" style="border-radius: 20px; padding: 30px;">
                <i class="fas fa-check-circle text-success mb-3" style="font-size: 4rem;"></i>
                <h5>Booking Confirmed!</h5>
                <p class="text-muted">You are all set with ${therapist.name} on ${date} at ${selectedTime}.</p>
                <button type="button" class="btn btn-outline-success mt-2" data-dismiss="modal">Excellent</button>
              </div>
            </div>
          `;
          document.body.appendChild(successModal);
          $(successModal).modal('show');
          $(successModal).on('hidden.bs.modal', function() {
            document.body.removeChild(successModal);
          });
        } else {
          errDiv.textContent = data.error || 'Failed to book appointment.';
          errDiv.style.display = 'block';
        }
      } catch (error) {
        console.error(error);
        errDiv.textContent = 'Network error. Please try again.';
        errDiv.style.display = 'block';
      } finally {
        this.disabled = false;
        this.innerHTML = 'Confirm Booking';
      }
    });

    $('#bookingModal').on('hidden.bs.modal', function() {
      document.body.removeChild(modal);
    });
  };
});
