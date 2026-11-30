Feature: JChatt prototype behaviours (acceptance tests, all passing in the prototype)

  Scenario: Send a message and get ticks and a reply
    Given I am on /chat with Aria Menon
    When I type "hello" and tap send
    Then my bubble appears at once with a sending clock
    And it becomes sent, delivered, then read when the reply arrives
    And Aria Menon stays first in the chat list

  Scenario: New chat from a contact
    Given I am on /chats
    When I tap the pencil and pick "Dev Patel"
    Then /chat opens with "Dev Patel" in the header

  Scenario: Add a contact by private ID
    When I open Add by private ID, type "@zoe.k" and tap Add and chat
    Then a chat with "Zoe K" is created and opened

  Scenario: Create a group
    When I tap the pencil, New group, pick members and tap the check
    Then /chat-group opens for the new group

  Scenario: Search is live and on-device
    When I open /search and type "route"
    Then results include Aria Menon

  Scenario: Archive, mute, pin
    When I open Contact and toggle Archive
    Then the chat leaves the list and an Archived row appears
    When I mute a chat for 8 hours
    Then its unread badge becomes a bell and replies do not add unread
    When I pin a chat
    Then a Pinned section appears on top

  Scenario: Vanishing message
    Given the chat timer is 10 seconds
    When I send "vanish me"
    Then it disappears 10 seconds later

  Scenario: Message actions
    When I tap a message
    Then I can react, reply, forward, star, copy and delete it, and each changes the message

  Scenario: Poll
    When I tap an option on the poll
    Then its count increases and my vote shows a check

  Scenario: Wallet
    When I send 500 to a contact
    Then the balance drops by 500 and a history row is added

  Scenario: Call log
    When I start a call and end it
    Then a new entry appears in /calls

  Scenario: Status
    When I post a status
    Then it appears first in /updates

  Scenario: Disguise
    When I choose the Fitness icon
    Then /disguise shows Fitness and the choice is remembered

  Scenario: Fake calculator
    Given the app is disguised as a calculator
    When I type 314159 and press =
    Then JChatt opens

  Scenario: Appearance
    When I choose Dark mode
    Then every surface switches to the dark palette and the choice is remembered
    When I choose the Mint theme
    Then ink and accent colours change everywhere

  Scenario: Persistence
    When I toggle any setting and reload
    Then the setting keeps its value

  Scenario: Web parity
    When I send a message in the web app
    Then it appears in the phone app too

  Scenario: First launch flow
    When I start fresh
    Then I see splash, 3 intro slides, create ID, lock-down, recovery phrase, permissions, then chats

  Scenario: Returning user
    When I start with an existing account
    Then I see splash, skeleton chat list, then chats
