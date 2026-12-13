/* =========================================================
   SIRNA. — Supabase Client & Database Service
   Paste your Publishable / Anon key from:
   Supabase Dashboard -> Project Settings -> API Keys
   ========================================================= */

window.SIRNA_SUPABASE = (() => {
  const SUPABASE_URL = 'https://wynqzpatfmikwtzbduoc.supabase.co';
  const SUPABASE_ANON_KEY = 'sb_publishable_UcZbONKpXOOAZWm6fEhMig_JIk-zJzw';

  const isConfigured =
    typeof window.supabase !== 'undefined' &&
    /^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(SUPABASE_URL.trim()) &&
    typeof SUPABASE_ANON_KEY === 'string' &&
    SUPABASE_ANON_KEY.trim().length > 20 &&
    !SUPABASE_ANON_KEY.includes('PASTE_YOUR') &&
    !SUPABASE_ANON_KEY.includes('YOUR_SUPABASE');

  const client = isConfigured
    ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
    : null;

  async function getSession() {
    if (!client) return null;
    const { data, error } = await client.auth.getSession();
    if (error) return null;
    return data.session || null;
  }

  async function signIn(email, password) {
    return client.auth.signInWithPassword({ email, password });
  }

  async function signUp(email, password, firstName, lastName) {
    const res = await client.auth.signUp({
      email,
      password,
      options: {
        data: { first_name: firstName, last_name: lastName }
      }
    });

    if (!res.error && res.data && res.data.user && res.data.session) {
      try {
        await client.from('profiles').upsert({
          id: res.data.user.id,
          first_name: firstName,
          last_name: lastName,
          email
        });
      } catch (e) {
        // Profile will be synced automatically on first account.html load
      }
    }
    return res;
  }

  async function signOut() {
    if (!client) return;
    await client.auth.signOut();
  }

  async function resetPassword(email) {
    const redirectTo = window.location.origin + '/login.html';
    return client.auth.resetPasswordForEmail(email, { redirectTo });
  }

  async function updatePassword(newPassword) {
    return client.auth.updateUser({ password: newPassword });
  }

  async function getProfile(user) {
    const { data, error } = await client
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .maybeSingle();

    if (error) throw error;
    if (data) return data;

    const meta = user.user_metadata || {};
    const fallbackFirst = meta.first_name || (user.email ? user.email.split('@')[0] : 'member');
    const fallbackLast = meta.last_name || '';
    await upsertProfile(user.id, fallbackFirst, fallbackLast, user.email || '');
    return {
      id: user.id,
      first_name: fallbackFirst,
      last_name: fallbackLast,
      email: user.email || ''
    };
  }

  async function upsertProfile(userId, firstName, lastName, email) {
    const { error } = await client.from('profiles').upsert({
      id: userId,
      first_name: firstName,
      last_name: lastName,
      email
    });
    if (error) throw error;

    await client.auth.updateUser({
      data: { first_name: firstName, last_name: lastName }
    });
  }

  async function getAddresses(userId) {
    const { data, error } = await client
      .from('addresses')
      .select('*')
      .eq('user_id', userId)
      .order('is_default', { ascending: false })
      .order('created_at', { ascending: false });

    if (error) throw error;
    return (data || []).map((row) => ({
      id: row.id,
      country: row.country,
      firstName: row.first_name,
      lastName: row.last_name,
      address: row.address,
      apartment: row.apartment || '',
      city: row.city,
      province: row.province,
      postalCode: row.postal_code,
      phone: row.phone,
      isDefault: Boolean(row.is_default)
    }));
  }

  async function saveAddress(userId, payload) {
    const existing = await getAddresses(userId);
    const dbRow = {
      user_id: userId,
      country: payload.country || 'Indonesia',
      first_name: payload.firstName,
      last_name: payload.lastName,
      address: payload.address,
      apartment: payload.apartment || '',
      city: payload.city,
      province: payload.province,
      postal_code: payload.postalCode,
      phone: payload.phone
    };

    if (payload.id) {
      const { error } = await client
        .from('addresses')
        .update(dbRow)
        .eq('id', payload.id)
        .eq('user_id', userId);
      if (error) throw error;
    } else {
      dbRow.is_default = existing.length === 0;
      const { error } = await client.from('addresses').insert(dbRow);
      if (error) throw error;
    }

    return getAddresses(userId);
  }

  async function setDefaultAddress(userId, addressId) {
    const { error: resetErr } = await client
      .from('addresses')
      .update({ is_default: false })
      .eq('user_id', userId);
    if (resetErr) throw resetErr;

    const { error: setErr } = await client
      .from('addresses')
      .update({ is_default: true })
      .eq('id', addressId)
      .eq('user_id', userId);
    if (setErr) throw setErr;

    return getAddresses(userId);
  }

  async function getOrders(userId) {
    const { data, error } = await client
      .from('orders')
      .select('id, created_at, total, status, order_items (*)')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) throw error;

    const months = [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'
    ];

    const flatList = [];
    (data || []).forEach((order) => {
      const dt = new Date(order.created_at);
      const dateStr = `${dt.getDate()} ${months[dt.getMonth()]} ${dt.getFullYear()}`;
      (order.order_items || []).forEach((item) => {
        flatList.push({
          id: item.id,
          orderId: order.id,
          date: dateStr,
          productId: item.product_id,
          name: item.product_name,
          size: item.size,
          qty: item.qty,
          price: item.unit_price * item.qty
        });
      });
    });

    return flatList;
  }

  async function createOrder(userId, summary, items) {
    const { data: orderData, error: orderErr } = await client
      .from('orders')
      .insert({
        user_id: userId || null,
        shipping_method: summary.shippingMethod,
        payment_method: summary.paymentMethod,
        subtotal: summary.subtotal,
        discount: summary.discount,
        shipping_cost: summary.shippingCost,
        total: summary.total,
        delivery_address: summary.deliveryAddress,
        status: 'pending'
      })
      .select('id')
      .single();

    if (orderErr) throw orderErr;

    const itemRows = items.map((item) => {
      const product = window.SIRNA_STORE.getProductById(item.productId);
      return {
        order_id: orderData.id,
        product_id: item.productId,
        product_name: product.name,
        size: item.size,
        qty: item.qty,
        unit_price: product.price
      };
    });

    const { error: itemsErr } = await client.from('order_items').insert(itemRows);
    if (itemsErr) throw itemsErr;

    return orderData;
  }

  return {
    client,
    isConfigured,
    getSession,
    signIn,
    signUp,
    signOut,
    resetPassword,
    updatePassword,
    getProfile,
    upsertProfile,
    getAddresses,
    saveAddress,
    setDefaultAddress,
    getOrders,
    createOrder
  };
})();
