#include <iostream>
#include "board.hpp"

using namespace std;


//ARGS: 
int main(int argc, char const *argv[])
{
    cout << "**************************************\n\n            DOUBLE TROUBLE\n\n**************************************\n\nBased on the original combinatorial game Nim, originally solved by Charles Bouton.\n" << endl;

    int response; //number of rounds response

    bool success = false;
    while (!success)
    {
        cout << "How many rounds would you like to play?" << endl;
        cin >> response;
    
        if (response % 2 == 0 || response < 1)
        {
            cout << "Enter a positive, odd number of rounds!" << endl;
        }else{
            success = true;
        }
    }

    int response2;
    cout << "\033[37mWho should Player 1 be?\n[0] Human\n[1] Random CPU\n[2] Smart CPU" << endl;
    cin >> response2;

    bool success2 = false; //player 1 response
    while (!success2)
    {
        if (response2 < 3 && response2 > -1)
        {
            success2 = true;
        }else{
            cout << "Please enter a valid input! [0, 1, 2]" << endl;
        }
    }

    int response3; //player 2 response
    cout << "\033[37mWho should Player 2 be?\n[0] Human\n[1] Random CPU\n[2] Smart CPU" << endl;
    cin >> response3;

    bool success3 = false;
    while (!success3)
    {
        if (response3 < 3 && response3 > -1)
        {
            success3 = true;
        }else{
            cout << "Please enter a valid input! [0, 1, 2]" << endl;
        }
    }

    bool flip = true;
    
    int player1wins = 0;
    int player2wins = 0;

    for (int i = 0; i < response; i++)
    {
        board gameboard;
        int result = gameboard.play(response2, response3, flip);
        
        result == 1 ? player1wins++ : player2wins++;
        flip = !flip;

        cout << "-------------------------\n Current score is " << player1wins << " to " << player2wins << "!" << endl;
    }

    string response4;
    cout << "Player " << ((player1wins > player2wins) ? 1 : 2) << " wins the set, " << max(player1wins, player2wins) << " win(s) to " << min(player1wins, player2wins) << "!\nThanks for Playing!\n\nEnter any text to close this window." << endl;
    cin >> response4;
    return 0;
}
