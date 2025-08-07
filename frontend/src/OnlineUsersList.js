import React from 'react';

function OnlineUsersList({ users, onSelect }) {
  return (
    <div>
      <h3>Online Users</h3>
      <ul>
        {users.map(user => (
          <li key={user.id}>
            <button onClick={() => onSelect(user)}>{user.name}</button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default OnlineUsersList;