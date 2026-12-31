const continueApp = e => {
    e.preventDefault()
    write('role', role)
    write('user_name', name.trim() || 'Chitra')
    write('user_phone', phone.trim())
    if (pharmPhone.trim()) write('pharmacist_phone', pharmPhone.trim())

    if (role === 'caregiver') {
      go('/caregiver')
    } else if (role === 'pharmacist') {
      go('/pharmacist')
    } else {
      go('/home')
    }
  }