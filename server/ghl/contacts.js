const GHLClient = require('./client');

class GHLContacts {
  constructor(apiKey, locationId) {
    this.client = new GHLClient(apiKey, locationId);
    this.locationId = locationId;
  }

  async findContact(phoneNumber, email) {
    // GHL API doesn't support searching by phone or email in query params
    // We'll skip search and rely on duplicate handling when creating
    return null;
  }

  async createContact(contactData) {
    // Create new contact
    // POST /contacts/
    const data = {
      locationId: this.locationId,
      firstName: contactData.firstName,
      lastName: contactData.lastName || '',
      phone: contactData.phone,
      email: contactData.email || '',
      companyName: contactData.companyName || '',
      tags: contactData.tags || ['Cold Call', 'Finish Maker']
    };

    // Add custom fields if configured
    if (process.env.GHL_CALL_STATUS_FIELD_ID) {
      data.customFields = [
        {
          id: process.env.GHL_CALL_STATUS_FIELD_ID,
          value: contactData.callStatus || 'Cold Call'
        }
      ];
    }

    try {
      const result = await this.client.makeRequest(
        'POST',
        '/contacts/',
        data
      );
      return result.contact || result;
    } catch (error) {
      // Handle duplicate contact error - GHL returns the existing contact ID
      if (error.status === 400 && error.response && error.response.meta && error.response.meta.contactId) {
        console.log('Contact already exists, using existing contact ID:', error.response.meta.contactId);
        // Return the existing contact ID so we can use it
        return { id: error.response.meta.contactId };
      }
      console.error('Error creating contact:', error);
      throw error;
    }
  }

  async updateContact(contactId, updates) {
    // Update existing contact
    // PUT /contacts/{contactId}
    // Note: locationId should NOT be in the body for updates
    try {
      // Remove locationId if present (not allowed in update body)
      const updateData = { ...updates };
      delete updateData.locationId;
      
      const result = await this.client.makeRequest(
        'PUT',
        `/contacts/${contactId}`,
        updateData
      );
      return result.contact || result;
    } catch (error) {
      console.error('Error updating contact:', error);
      throw error;
    }
  }

  async findOrCreateContact(phone, email, name, company) {
    // Find existing or create new contact
    // GHL requires email to be a valid email format - use placeholder if empty
    const validEmail = email && email.includes('@') ? email : `no-email-${phone.replace(/[^0-9]/g, '')}@finishmaker.placeholder`;
    
    console.log('Finding or creating contact:', { phone, email, validEmail, name, company });
    let contact = await this.findContact(phone, validEmail);
    
    const nameParts = name ? name.split(' ') : ['', ''];
    const firstName = nameParts[0] || '';
    const lastName = nameParts.slice(1).join(' ') || '';
    
    if (!contact) {
      console.log('Contact not found, creating new contact');
      try {
        // Create new contact
        contact = await this.createContact({
          firstName: firstName,
          lastName: lastName,
          phone: phone,
          email: validEmail, // Use validated email (placeholder if needed)
          companyName: company,
          callStatus: 'Cold Call'
        });
        console.log('Contact created:', contact?.id || 'unknown');
      } catch (error) {
        // If duplicate error, extract contact ID from error response
        if (error.status === 400 && error.response && error.response.meta && error.response.meta.contactId) {
          console.log('Contact already exists (duplicate), using existing contact ID:', error.response.meta.contactId);
          contact = { id: error.response.meta.contactId };
        } else {
          throw error;
        }
      }
    } else {
      console.log('Contact found, updating:', contact.id);
    }
    
    // Always update the contact with latest info (whether found or created)
    if (contact && contact.id) {
      const updateData = {};
      if (email) updateData.email = email;
      if (company) updateData.companyName = company;
      if (firstName) updateData.firstName = firstName;
      if (lastName) updateData.lastName = lastName;
      
      if (Object.keys(updateData).length > 0) {
        try {
          contact = await this.updateContact(contact.id, updateData);
        } catch (updateError) {
          console.error('Error updating contact, but continuing with existing contact:', updateError.message);
          // Continue with the contact we have even if update fails
        }
      }
    }
    
    if (!contact || !contact.id) {
      throw new Error('Failed to create or retrieve contact - no contact ID returned');
    }
    
    return contact;
  }
}

module.exports = GHLContacts;

